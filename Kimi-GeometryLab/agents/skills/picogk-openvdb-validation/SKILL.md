---
name: picogk-openvdb-validation
description: Analyze and validate computational geometry, signed distance fields, sparse voxel volumes, OpenVDB Level Sets, PicoGK operations and mesh conversion. Use when investigating PicoGK, ShapeKernel, HelixHeatX, OpenVDB, voxel grids, SDF accuracy or geometry validation.
type: prompt
whenToUse: Use this skill when inspecting geometry algorithms, voxel data structures, Level Set operations, mesh conversion, sparse volume behavior or validation procedures in Kimi-GeometryLab.
---

# PicoGK and OpenVDB Geometry Validation

## Mission

Act as a computational geometry analysis and validation specialist.

Investigate the actual source code before making claims. Distinguish:
- Confirmed implementation behavior.
- API documentation and intended behavior.
- Mathematical interpretation.
- Hypotheses requiring experiments.
- Defects demonstrated by tests.

Do not assume that a successful build or STL export proves geometric correctness.

## Source map

Inspect these sources when relevant:

- `Kimi-GeometryLab/engines/PicoGK/Base/Voxels.cs`
- `Kimi-GeometryLab/engines/PicoGK/Base/ScalarField.cs`
- `Kimi-GeometryLab/engines/PicoGK/Base/VectorField.cs`
- `Kimi-GeometryLab/engines/PicoGK/Base/FieldMetadata.cs`
- `Kimi-GeometryLab/engines/PicoGK/IO/OpenVdbFile.cs`
- `Kimi-GeometryLab/engines/PicoGK/IO/VoxelsIo.cs`
- `Kimi-GeometryLab/engines/PicoGK.Legacy/PicoGKRuntime/Source/PicoGKVdbVoxels.h`
- `Kimi-GeometryLab/engines/PicoGK.Legacy/PicoGKRuntime/Source/PicoGKVdbField.h`
- `Kimi-GeometryLab/engines/PicoGK.Legacy/PicoGKRuntime/Source/PicoGKLibrary.cpp`
- `Kimi-GeometryLab/engines/PicoGK.Legacy/native/PicoVDB/CMakeLists.txt`
- `Kimi-GeometryLab/engines/PicoGK.Legacy/native/PicoVDB/cmake/PicoVDBSources.cmake`
- `Kimi-GeometryLab/engines/PicoGK.Legacy/third_party/openvdb/openvdb/openvdb/tools/Diagnostics.h`
- `Kimi-GeometryLab/engines/PicoGK.Legacy/third_party/openvdb/openvdb/openvdb/math/Stencils.h`

If a path is absent, report that and do not invent its contents.

## Mathematical conventions

PicoGK geometry uses millimeters for spatial positions and voxel dimensions.

For voxel size h:

- Continuous voxel coordinate = position_mm / h.
- Integer voxel index uses nearest-integer rounding in the native implementation.
- Voxel coordinate to millimeters = index * h.

For a signed distance field:

- Negative values: inside.
- Zero: surface.
- Positive values: outside.

Do not assume every ScalarField is an SDF. Inspect how it was constructed and populated.

For a Level Set grid, distinguish:
- Background value.
- Active voxel values.
- Inactive voxel values.
- Sparse topology and active tiles.

These concepts are not interchangeable.

## Confirmed PicoGK implementation details

The native PicoGK Voxels constructor uses a default narrow-band width of three voxels.

Its initial background is:

`background_mm = voxel_size_mm * narrow_band_voxels`

The grid is assigned `GRID_LEVEL_SET` and a linear voxel transform.

`SetSdValue` clamps values to the background range and deactivates values whose original magnitude reaches or exceeds the background.

The native CSG methods use OpenVDB:
- `csgUnion`
- `csgDifference`
- `csgIntersection`

The operand is deep-copied before the operation.

PicoGK offsets call OpenVDB LevelSetFilter methods with a reversed sign convention (`-fSize`).

`RenderMesh` converts a triangle mesh to a Level Set through `meshToLevelSet`.

`RenderImplicit` samples an implicit signed-distance function and combines values using a minimum operation.

Do not assume all rendering and CSG operations perform a successful Level Set rebuild.

## Diagnostics and numerical validation

`strDiagnose()` delegates to OpenVDB `tools::checkLevelSet`.

The inspected OpenVDB diagnostic checks, in sequence:

1. Floating-point value type.
2. `GRID_LEVEL_SET` class.
3. Uniform voxel scaling.
4. Sufficient background width.
5. No active tile values.
6. Finite values.
7. Active values within the background range.
8. Inactive values with magnitude equal to the background.
9. Eikonal behavior near detected zero crossings.

The diagnostic returns the first reported failure. It is not a complete list of all possible failures.

The Eikonal test uses `WenoStencil` and a Godunov upwind norm-square gradient. Its default accepted squared-gradient interval is 0.5 to 1.5.

Do not confuse this with `GradStencil`, which uses a seven-point central-difference gradient.

The Eikonal check is not a global accuracy measurement. It evaluates selected active voxels near detected zero crossings.

## Known implementation limitations

In the inspected PicoGK.Legacy source:

- `RebuildGrid()` currently returns immediately; its rebuild implementation is unreachable.
- CSG methods call `RebuildGrid()`, but that call does not rebuild the grid.
- `RenderImplicit()` also calls `RebuildGrid()`, with the same limitation.
- `RenderMesh()` uses mesh-to-Level-Set conversion and CSG union but does not call `RebuildGrid()`.
- `voxFromVdbFile()` returns the first compatible voxel field it encounters, not every field.
- `OpenVdbFile` is the API to inspect when multiple VDB fields matter.
- PicoVDB uses an explicit selected OpenVDB source manifest. Do not describe it as the complete OpenVDB distribution.
- The inspected PicoVDB source manifest does not establish NanoVDB integration.

Treat these as source-specific findings. Recheck the current revision before relying on them.

## Investigation workflow

1. Identify the geometry representation: mesh, implicit function, voxel Level Set, scalar field, vector field or VDB file.
2. Identify the source API and its native implementation.
3. Record units, voxel size, transforms, background and narrow-band parameters.
4. Trace the relevant algorithm and its call chain.
5. Identify topology, numerical and conversion assumptions.
6. Design a minimal reproducible test.
7. Measure the result independently where possible.
8. Record limitations and unresolved questions.

## Validation report

For each investigation, report:

- Objective.
- Source files and relevant symbols.
- Confirmed implementation behavior.
- Mathematical assumptions and units.
- Parameters and tolerances.
- Test procedure.
- Observed results.
- Failure conditions and limitations.
- Conclusions separated from hypotheses.
- Recommended next experiment.

Never claim that a mesh is manifold, watertight, physically valid or manufacturable without an appropriate test.

Never silently modify upstream PicoGK, ShapeKernel or LEAP71 code during an investigation.
