import bpy as b, numpy as np, sys, os,json,gzip,struct
from mathutils import Vector as V
titles=['Terminal','Archive','Observatory','Garden','Exchange','Pool','Cathedral','Waiting Room']
for i,title in enumerate(titles):
 b.ops.wm.open_mainfile(filepath=os.path.abspath('Blender/'+title+'.blend'))
 s=b.context.scene;data=[];balls=[];colors={};ballobs=[];chunks={}
 for o in s.objects:
  if o.type not in ['MESH','FONT','CURVE']:continue
  if o.name in ('Water','Orbital sea') or o.active_material.name=='Firmament':continue
  x,y,z=o.location
  if o.type=='MESH' and len(o.data.vertices)==8 and (o.dimensions.x>12 and z<=0 or (i==7 and (abs(x)>10 or abs(y)>10 or o.dimensions.x>20)) or (i==5 and abs(x)>9)):continue
  if o.type=='MESH' and len(o.data.vertices)>500 and o.name.split('.')[0]==o.active_material.name:ballobs.append(o);continue
  for m in o.modifiers:
   if m.type=='BEVEL':m.segments=2
  if o.type=='CURVE':o.data.bevel_resolution=1 if o.data.bevel_depth>.035 else 0
  data.append(o)
 def mat(o):
  m=o.active_material;n=m.name.split('.')[0];p=m.node_tree.nodes.get('Principled BSDF').inputs
  colors[n]=[list(m.diffuse_color[:3]),p['Roughness'].default_value,p['Metallic'].default_value,p['Emission Strength'].default_value]
  return n
 for o in ballobs:balls.append([mat(o),np.array(o.matrix_world)[:3,:].flatten().round(5).tolist()])
 dg=b.context.evaluated_depsgraph_get()
 for o in data:
  ob=o.evaluated_get(dg);me=ob.to_mesh()
  if not me or not me.polygons:continue
  matname=mat(o)
  if matname=='Indigo' and i==4 and o.dimensions.x>6:pass
  p=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',p)
  M=np.array(o.matrix_world)
  pos=p.reshape(-1,3)@M[:3,:3].T+M[:3,3]
  nor=np.empty(len(me.loops)*3,'f');me.corner_normals.foreach_get('vector',nor)
  n=nor.reshape(-1,3)@np.linalg.pinv(M[:3,:3]);n/=np.maximum(.0001,np.linalg.norm(n,axis=1,keepdims=True))
  v=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',v)
  t=np.empty(len(me.loop_triangles)*3,'i');me.loop_triangles.foreach_get('loops',t)
  chunks.setdefault(matname,[]).append(np.concatenate([pos[v[t]],n[t]],1))
  ob.to_mesh_clear()
 out=[];parts=[]
 for m,arrays in chunks.items():
  a=np.concatenate(arrays)
  verts,index=np.unique(np.round(a*[950]*1 if False else a*np.array([950]*3+[127]*3)).clip(-32767,32767).astype('<i2'),axis=0,return_inverse=True)
  out+=[verts.tobytes(),index.astype('<u4').tobytes()]
  parts.append([m,len(verts),index.size])
 header=json.dumps([colors,parts,balls],separators=(',',':')).encode()
 header+=b' '*((-len(header))%4)
 with gzip.open(str(i)+'.gz','wb',compresslevel=6) as f:f.write(struct.pack('<I',len(header))+header+b''.join(out))
 print(title,len(balls),sum(x[2] for x in parts)//3,list(colors.keys()),flush=True)
