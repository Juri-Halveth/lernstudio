import Std

/-!
A single shared transfer rule, stated over natural numbers.

The maximum is a parameter. Setting it to maxU64 gives the input/output
range used by the Rust, Swift, and Kotlin teaching implementations.
Natural-number arithmetic in this model does not wrap at a machine limit.
The result includes the unchanged state when a request is rejected.
-/

namespace SharedRule

def maxU64 : Nat := 18446744073709551615

structure State where
  accountA : Nat
  accountB : Nat
  deriving DecidableEq, Repr

structure Outcome where
  accepted : Bool
  state : State
  deriving DecidableEq, Repr

abbrev Within (maximum : Nat) (s : State) : Prop :=
  s.accountA ≤ maximum ∧ s.accountB ≤ maximum

abbrev ValidInput (maximum : Nat) (s : State) (amount : Nat) : Prop :=
  Within maximum s ∧ amount ≤ maximum

abbrev CanTransfer (maximum : Nat) (s : State) (amount : Nat) : Prop :=
  amount ≤ s.accountA ∧ s.accountB + amount ≤ maximum

abbrev Allowed (maximum : Nat) (s : State) (amount : Nat) : Prop :=
  ValidInput maximum s amount ∧ CanTransfer maximum s amount

def total (s : State) : Nat := s.accountA + s.accountB

def transfer (maximum : Nat) (s : State) (amount : Nat) : Outcome :=
  if Allowed maximum s amount then
    { accepted := true
      state := { accountA := s.accountA - amount
                 accountB := s.accountB + amount } }
  else
    { accepted := false, state := s }

/-- Acceptance has exactly the declared input and business conditions. -/
theorem accepted_iff (maximum : Nat) (s : State) (amount : Nat) :
    (transfer maximum s amount).accepted = true ↔ Allowed maximum s amount := by
  by_cases h : Allowed maximum s amount
  · simp only [transfer, if_pos h]
    exact ⟨fun _ => h, fun _ => True.intro⟩
  · simp only [transfer, if_neg h]
    exact ⟨fun hfalse => Bool.noConfusion hfalse, fun hp => False.elim (h hp)⟩

/-- Within the input domain, only the two transfer conditions decide. -/
theorem accepted_iff_on_valid_input (maximum : Nat) (s : State) (amount : Nat)
    (hvalid : ValidInput maximum s amount) :
    (transfer maximum s amount).accepted = true ↔ CanTransfer maximum s amount := by
  rw [accepted_iff]
  exact and_iff_right hvalid

/-- A successful transfer neither creates nor removes any units. -/
theorem accepted_conserves_total (maximum : Nat) (s : State) (amount : Nat)
    (haccepted : (transfer maximum s amount).accepted = true) :
    total (transfer maximum s amount).state = total s := by
  have hallowed := (accepted_iff maximum s amount).mp haccepted
  have hfunds : amount ≤ s.accountA := hallowed.2.1
  simp only [transfer, if_pos hallowed, total]
  rw [Nat.add_comm s.accountB amount, ← Nat.add_assoc, Nat.sub_add_cancel hfunds]

/-- Both output accounts of a successful transfer fit the declared limit. -/
theorem accepted_outputs_bounded (maximum : Nat) (s : State) (amount : Nat)
    (haccepted : (transfer maximum s amount).accepted = true) :
    Within maximum (transfer maximum s amount).state := by
  have hallowed := (accepted_iff maximum s amount).mp haccepted
  simp only [transfer, if_pos hallowed, Within]
  exact ⟨Nat.le_trans (Nat.sub_le _ _) hallowed.1.1.1, hallowed.2.2⟩

/-- An invalid request is rejected with the complete original state. -/
theorem disallowed_unchanged (maximum : Nat) (s : State) (amount : Nat)
    (hdisallowed : ¬ Allowed maximum s amount) :
    transfer maximum s amount = { accepted := false, state := s } := by
  simp [transfer, hdisallowed]

/-- Observing rejection is enough to conclude that neither account changed. -/
theorem rejected_unchanged (maximum : Nat) (s : State) (amount : Nat)
    (hrejected : (transfer maximum s amount).accepted = false) :
    (transfer maximum s amount).state = s := by
  by_cases hallowed : Allowed maximum s amount
  · simp only [transfer, if_pos hallowed] at hrejected
    exact Bool.noConfusion hrejected
  · simp [transfer, hallowed]

/-- The total operation preserves the sum, including rejected requests. -/
theorem every_outcome_conserves_total (maximum : Nat) (s : State) (amount : Nat) :
    total (transfer maximum s amount).state = total s := by
  by_cases hallowed : Allowed maximum s amount
  · exact accepted_conserves_total maximum s amount
      ((accepted_iff maximum s amount).mpr hallowed)
  · rw [disallowed_unchanged maximum s amount hallowed]

/-- A valid initial state stays bounded even when the request is rejected. -/
theorem bounded_state_is_preserved (maximum : Nat) (s : State) (amount : Nat)
    (hstate : Within maximum s) :
    Within maximum (transfer maximum s amount).state := by
  by_cases hallowed : Allowed maximum s amount
  · exact accepted_outputs_bounded maximum s amount
      ((accepted_iff maximum s amount).mpr hallowed)
  · simpa only [disallowed_unchanged maximum s amount hallowed] using hstate

/-- A safe machine implementation can check subtraction before addition. -/
theorem capacity_guard_equivalent (maximum balance amount : Nat)
    (hbalance : balance ≤ maximum) :
    balance + amount ≤ maximum ↔ amount ≤ maximum - balance := by
  exact (Nat.le_sub_iff_add_le' hbalance).symm

-- Boundary facts instantiate the general model; they are not its proof.
example : (transfer maxU64 ⟨0, maxU64⟩ 0).accepted = true := by decide
example : transfer maxU64 ⟨1, maxU64⟩ 1 = ⟨false, ⟨1, maxU64⟩⟩ := by decide
example : transfer maxU64 ⟨maxU64, 0⟩ maxU64 = ⟨true, ⟨0, maxU64⟩⟩ := by decide

-- Lean reports the trusted logical axioms occurring in these proof terms.
#print axioms accepted_iff
#print axioms accepted_iff_on_valid_input
#print axioms accepted_conserves_total
#print axioms accepted_outputs_bounded
#print axioms disallowed_unchanged
#print axioms rejected_unchanged
#print axioms every_outcome_conserves_total
#print axioms bounded_state_is_preserved
#print axioms capacity_guard_equivalent

end SharedRule
