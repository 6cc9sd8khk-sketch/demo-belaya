# переэкспорт model/tooth.glb из blender/tooth.blend: blender -b blender/tooth.blend -P blender/export.py
import bpy, os
D = os.path.dirname(os.path.abspath(__file__))
bpy.ops.export_scene.gltf(filepath=D + '/../model/tooth.glb', export_format='GLB', export_draco_mesh_compression_enable=True,
                          export_draco_mesh_compression_level=7, export_draco_texcoord_quantization=12, export_yup=True, export_apply=True,
                          export_image_format='NONE', export_materials='EXPORT', use_selection=False,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False)
