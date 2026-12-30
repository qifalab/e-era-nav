"""Build only the member's sigma. Run with blender -b -t 2 -P scripts/blender/build_math_workbench.py."""
from pathlib import Path
import bpy

output = Path(__file__).resolve().parents[2] / "src/assets/math-workbench.glb"
vertices, faces, colors = [], [], []


def extrude(outline, depth, color):
    """Clockwise front outline in the X/Z plane, facing -Y."""
    front = list(range(len(vertices), len(vertices) + len(outline)))
    back = [i + len(outline) for i in front]
    for y in (-depth / 2, depth / 2):
        vertices.extend((x, y, z) for x, z in outline)
    faces.extend((front[::-1], back))
    for i in range(len(front)):
        faces.append((front[i-1], front[i], back[i], back[i-1]))
    colors.extend([color] * (len(front) + 2))


# The inward and outward corners in the middle follow the 2D summation symbol.
extrude([
    (-.49, .60), (.48, .60), (.48, .40), (-.17, .40),
    (.21, .01), (-.17, -.38), (.48, -.38), (.48, -.58),
    (-.49, -.58), (-.49, -.40), (-.09, .01), (-.49, .42),
], .27, (.025, .19, .52, 1))
extrude([(-.56, -.58), (.56, -.58), (.56, -.68), (-.56, -.68)],
        .41, (.49, .75, .89, 1))

mesh = bpy.data.meshes.new("Sigma")
mesh.from_pydata(vertices, [], faces)
mesh.update()
attr = mesh.color_attributes.new(name="SculptureColor", type="BYTE_COLOR", domain="CORNER")
for face, color in zip(mesh.polygons, colors):
    for loop in face.loop_indices:
        attr.data[loop].color = color
material = bpy.data.materials.new("Math enamel")
material.use_nodes = True
shader = next(n for n in material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
shader.inputs["Base Color"].default_value = (1, 1, 1, 1)
shader.inputs["Roughness"].default_value = .30
mesh.materials.append(material)
bpy.ops.object.select_all(action='DESELECT')
obj = bpy.data.objects.new("math-workbench", mesh)
bpy.context.collection.objects.link(obj)
obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(output), export_format='GLB',
                          use_selection=True, export_vertex_color='ACTIVE', export_yup=True)
