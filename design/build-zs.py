import bpy,json,os
root=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
data=[]
def curve(x,y,X,Y,u,v):
    a,b=p[-1]
    for i in range(1,21):
        t=i/20
        s=1-t
        p.append((s**3*a+3*s*s*t*x+3*s*t*t*X+t**3*u,s**3*b+3*s*s*t*y+3*s*t*t*Y+t**3*v))
def letter(name,points,z,col):
    c=bpy.data.curves.new(name,'CURVE')
    c.dimensions='2D'
    c.fill_mode='BOTH'
    c.extrude=.165
    c.bevel_depth=.047
    c.bevel_resolution=5
    sp=c.splines.new('POLY')
    sp.points.add(len(points)-1)
    for pt,(x,y) in zip(sp.points,points):
        pt.co=((x-192)/60,(171-y)/60,z,1)
    sp.use_cyclic_u=True
    obj=bpy.data.objects.new(name,c)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.convert(target='MESH')
    mat=bpy.data.materials.new(name+' • Glass')
    mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=col
    bs.inputs['Transmission Weight'].default_value=.7
    bs.inputs['Roughness'].default_value=.12
    obj.data.materials.append(mat)
    mesh=obj.data
    mesh.calc_loop_triangles()
    data.append(dict(vertices=[round(float(v),5) for pt in mesh.vertices for v in pt.co],indices=[i for tri in mesh.loop_triangles for i in tri.vertices]))
    obj.select_set(False)
letter('Z',[(79,74),(221,74),(146,164),(111,211),(234,211),(178,264),(46,264),(150,114),(60,114)],-.10,(.01,.18,1,1))
p=[(335,87)]
curve(263,48,181,86,184,134)
curve(187,179,289,181,289,213)
curve(289,234,254,239,231,228)
p.extend([(195,262)])
curve(256,291,340,265,341,212)
curve(342,150,230,156,230,127)
curve(230,107,279,105,315,126)
letter('S',p,.04,(.42,.012,1,1))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'ZS.blend'),compress=True)
with open(os.path.join(root,'../app/zs-model.json'),'w') as f:json.dump(data,f,separators=(',',':'))
