"""Render the two illustrated states of the laptop exercise using Blender 5 and Cycles.

blender --background --factory-startup --python werkzeug/render-quest-laptop.py -- OUTPUT_DIRECTORY
The PNG masters share geometry and camera. The two WebP images used by the lesson are encoded from them.
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

output = Path(sys.argv[sys.argv.index("--") + 1])
output.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 32
scene.cycles.use_denoising = True
preferences = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
    try:
        preferences.compute_device_type = backend
        preferences.refresh_devices()
    except (TypeError, RuntimeError):
        continue
    devices = [d for d in preferences.devices if d.type == backend]
    if devices:
        for device in preferences.devices:
            device.use = device.type == backend
        scene.cycles.device = "GPU"
        print("Cycles device:", devices[0].name, flush=True)
        break

scene.render.resolution_x = 1040
scene.render.resolution_y = 500
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
world = scene.world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (.20, .25, .31, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = .36

def material(name, color, metallic=0, rough=.42, glow=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = glow
    return mat

shell = material("Bead blasted silver", (.42,.49,.53), .82, .26)
bezel = material("Anodized graphite", (.023,.036,.048), .68, .31)
glass = material("Unlit display glass", (.009,.017,.024), .42, .16)
key = material("Dark PBT", (.023,.033,.039), .12, .43)
line = material("Machined recess", (.055,.077,.085), .64, .29)
rubber = material("Cable jacket", (.055,.065,.07), .06, .55)
plug_mat = material("Warm ceramic plug", (.61,.54,.39), .31, .30)
print_mat = material("Key legends", (.74,.77,.71), .05, .40)
amber = material("Empty battery", (1.0,.22,.07), .08, .35, 1.8)
mint = material("Charge indicator", (.23,.93,.60), .05, .32, 1.9)
desk = material("Slate desktop", (.048,.070,.078), .23, .52)

def box(name, pos, size, mat, radius=.02, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    if radius:
        bevel = obj.modifiers.new("Edge machining","BEVEL")
        bevel.width = radius
        bevel.segments = 4
        obj.modifiers.new("Surface normals","WEIGHTED_NORMAL")
    return obj

def tube(name, coords, radius, mat):
    curve = bpy.data.curves.new(name,"CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 28
    curve.bevel_depth = radius
    curve.bevel_resolution = 4
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(coords)-1)
    for pt,co in zip(spline.bezier_points,coords):
        pt.co = co
        pt.handle_left_type = pt.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name,curve)
    scene.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj

def legend(txt,x,y,z,size):
    data = bpy.data.curves.new("Legend","FONT")
    data.body = txt
    data.align_x = "CENTER"
    data.align_y = "CENTER"
    data.size = size
    data.resolution_u = 1
    obj = bpy.data.objects.new("Legend "+txt,data)
    scene.collection.objects.link(obj)
    obj.location=(x,y,z)
    data.materials.append(print_mat)

box("Desk",(0,0,-.17),(200,200,.30),desk)
box("Base",(0,0,.099),(3.36,2.1,.143),shell,.078)
box("Lower lip",(0,0,.052),(3.30,2.04,.081),bezel,.055)
box("Keyboard tray",(0,.20,.168),(2.99,.984,.019),line,.058)
box("Touchpad outline",(0,-.646,.17),(1.05,.498,.009),line,.034)
box("Touchpad",(0,-.646,.174),(1.026,.472,.009),shell,.030)
tilt = math.radians(-13)
def screen_pos(x,y,z):
    return (x,.913+y*math.cos(tilt)-z*math.sin(tilt),.177+y*math.sin(tilt)+z*math.cos(tilt))
def surface(name,x,y,z,size,mat,radius):
    return box(name,screen_pos(x,y,z),size,mat,radius,(tilt,0,0))
surface("Lid",0,0,.946,(3.36,.096,1.90),shell,.057)
surface("Black frame",0,-.053,.946,(3.305,.025,1.846),bezel,.039)
surface("Glass",0,-.070,.956,(3.17,.012,1.654),glass,.028)
surface("Camera",0,-.070,1.828,(.044,.012,.044),glass,.014)
for x in (-1.12,1.12):
    box("Hinge",(x,.897,.170),(.54,.18,.12),bezel,.045)
for row,chars in enumerate(("1234567890+-","QWERTZUIOP<>","ASDFGHJKL:;'","YXCVBNM,./!?")):
    y = .552-.193*row
    for col,char in enumerate(chars):
        x = (col-5.5)*.216 + (row%2)*.028
        box("Key",(x,y,.199),(.196,.164,.053),key,.024)
        legend(char,x,y,.226,.065)
for x,width in ((-1.08,.38),(-.74,.23),(0,1.16),(.74,.23),(1.09,.39)):
    box("Lower key",(x,-.229,.199),(width,.15,.053),key,.02)
for x in (1.44,-1.43):
    box("Function key",(x,.59,.20),(.109,.13,.051),key,.023)
legend("+",-1.43,.59,.228,.072)
angles = [math.radians(120+300*i/20) for i in range(21)]
tube("Power symbol",[(1.44+.028*math.cos(a),.59+.028*math.sin(a),.228) for a in angles],.0029,print_mat)
tube("Power stroke",[(1.44,.605,.228),(1.44,.629,.228)],.0029,print_mat)
box("Charge port",(-1.676,.35,.103),(.018,.19,.054),line,.009)
case=box("Plug",(-2.25,.35,.073),(.36,.148,.096),plug_mat,.035)
tip=box("Connector",(-2.032,.35,.073),(.115,.088,.042),shell,.014)
def power_line(connected):
    end = -2.429+(.475 if connected else 0)
    return tube("Charging cable",[(-4.2,-.63,.036),(-3.13,-.69,.035),(-2.83,-.32,.036),(-2.65,.252,.035),(end,.35,.073)],.033,rubber)
cable = power_line(False)
# The lit indicator is part of the display plane and shares its perspective.
for x,z,sx,sz in ((-.147,.96,.012,.132),(.147,.96,.012,.132),(0,1.025,.294,.012),(0,.895,.294,.012),(.166,.96,.019,.052)):
    surface("Battery outline",x,-.078,z,(sx,.005,sz),print_mat,.003)
charge = surface("Battery level",-.116,-.081,.96,(.032,.005,.091),amber,.002)

def light(name,position,target,power,color,size):
    data=bpy.data.lights.new(name,"AREA")
    data.energy=power
    data.color=color
    data.shape="DISK"
    data.size=size
    obj=bpy.data.objects.new(name,data)
    scene.collection.objects.link(obj)
    obj.location=position
    obj.rotation_euler=(Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()
light("Cool left softbox",(-4,-2,5),(0,0,0),460,(.72,.87,1),4.4)
light("Warm rim",(3,3,4),(0,.5,1),520,(1,.75,.49),3.0)
light("Front white reflector",(1,-4,4),(0,0,.5),300,(.88,.96,1),3.2)
bpy.ops.object.camera_add(location=(-2.95,-7.95,4.30))
cam=bpy.context.object
cam.rotation_euler=(Vector((-.22,.15,.965))-cam.location).to_track_quat("-Z","Y").to_euler()
cam.data.type="ORTHO"
cam.data.ortho_scale=6.7
scene.camera=cam
for name in ("quest-laptop","quest-laptop-charging"):
    if name.endswith("charging"):
        case.location.x += .475
        tip.location.x += .475
        bpy.data.objects.remove(cable,do_unlink=True)
        power_line(True)
        charge.hide_render=True
        for i in range(3):
            surface("Charging cell",-.095+.076*i,-.081,.96,(.055,.005,.090),mint,.003)
    bpy.context.view_layer.update()
    for control,xyz in (("charger",case.location),("sound",(-1.43,.59,.228)),("power",(1.44,.59,.228))):
        uv = world_to_camera_view(scene,cam,Vector(xyz))
        print(f"{name} {control}: {100*uv.x:.2f}% {100*(1-uv.y):.2f}%",flush=True)
    scene.render.filepath=str(output/(name+".png"))
    bpy.ops.render.render(write_still=True)
