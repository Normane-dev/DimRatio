# DimRatio — Anonymous Review Artifact

**[Open the Project Page for more cases](https://normane-dev.github.io/DimRatio/)**

The page includes six-view sweeps with positive and negative edits from 10% to 50%, RGB EPI comparisons with TRELLIS and GaussianEditor, and an ablation of Independent 2D, Shared 2D, and DimRatio (Shared 3D). Use **Previous / Next case** to browse objects and **Increase / Decrease** to switch the direction of the sweep. Static previews are included below.

This repository accompanies **DimRatio**, a framework for **Geometric Multi-view Generation**. Given an object image and target dimensions, the task is to generate a complete set of standard-view product images whose proportions correctly reflect the requested dimensional changes.

Existing multi-view generation methods often provide limited viewpoint coverage, while text- or layout-based proportion controls do not impose a shared geometric condition across views. DimRatio addresses these limitations through two coordinated blocks:

1. **ViewForge Block** completes the missing standard views and establishes a complete shared geometric representation of the input object.
2. **ShapeSync Block** transforms the shared geometry according to the target dimension ratios. Its **Detail-Aware Axis Warp (DAAW)** adaptively distributes the deformation while preserving salient geometric details, and the transformed geometry provides consistent conditions for all affected views.

![DimRatio pipeline](assets/pipeline.png)

## Method overview

During input preparation, the reference image is expanded into horizontal views and reconstructed as a 3D proxy. The ViewForge Block centers and normalizes this proxy, locks a shared six-view camera setup, and renders geometric conditions for completing the basic six views. Given a target proportion, the ShapeSync Block converts the source and target dimensions into axis-wise scale ratios, applies DAAW to the shared proxy, and renders transformed normal and position conditions with the same cameras. These conditions guide the same geometry-conditioned multi-view generation model to produce the dimension-controlled views.

![Qualitative dimension-control results](assets/complete_function.png)

The figure shows the basic six-view completion and independent `+20%` changes in depth, height, and width. Dashed boxes indicate the views affected by each dimension change.

## Dimension sweep

The red armchair is shown from the same six cameras across the sweep. The views are ordered Front, Right, Back, Left, Top, Bottom.

| Requested width change | Generated six views |
| :--- | :--- |
| **Original** | ![Original red armchair six views](docs/assets/case-gallery/sweep/red-chair/baseline.webp) |
| +10% | ![Width plus 10 percent](docs/assets/case-gallery/sweep/red-chair/width_p10.webp) |
| +20% | ![Width plus 20 percent](docs/assets/case-gallery/sweep/red-chair/width_p20.webp) |
| +30% | ![Width plus 30 percent](docs/assets/case-gallery/sweep/red-chair/width_p30.webp) |
| +40% | ![Width plus 40 percent](docs/assets/case-gallery/sweep/red-chair/width_p40.webp) |
| +50% | ![Width plus 50 percent](docs/assets/case-gallery/sweep/red-chair/width_p50.webp) |

<details>
<summary>Show negative width changes (−10% to −50%)</summary>

| Requested width change | Generated six views |
| :--- | :--- |
| **Original** | ![Original red armchair six views](docs/assets/case-gallery/sweep/red-chair/baseline.webp) |
| −10% | ![Width minus 10 percent](docs/assets/case-gallery/sweep/red-chair/width_m10.webp) |
| −20% | ![Width minus 20 percent](docs/assets/case-gallery/sweep/red-chair/width_m20.webp) |
| −30% | ![Width minus 30 percent](docs/assets/case-gallery/sweep/red-chair/width_m30.webp) |
| −40% | ![Width minus 40 percent](docs/assets/case-gallery/sweep/red-chair/width_m40.webp) |
| −50% | ![Width minus 50 percent](docs/assets/case-gallery/sweep/red-chair/width_m50.webp) |

</details>

At the ±50% bounds, the DAAW constraints yield uniform scaling along the edited axis.

## Additional comparisons

### DAAW geometry comparison

We evaluate 16 objects with separate ±20% edits along width, depth, and height (96 edits). Target extent counts use all 96 edits; Detail Distortion measures saliency-weighted edge-length change on the 95 conditions that match the target extents for all three methods.

| Method | Target Extent Satisfied ↑ | Overall ↓ | Width ↓ | Depth ↓ | Height ↓ |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Uniform Axis Scaling | **96/96** | 0.0668 | 0.0674 | 0.0628 | 0.0700 |
| Detail-Aware Resizing (Kraevoy et al., reimplementation) | 95/96 | 0.0711 | 0.0905 | 0.0572 | 0.0651 |
| **DAAW (Ours)** | **96/96** | **0.0553** | **0.0572** | **0.0496** | **0.0589** |

DAAW reaches the target extents in all 96 edits and reduces mean Detail Distortion by 17.2% versus uniform axis scaling and 22.2% versus the detail-aware resizing baseline. The advantage is most consistent for width edits.

**Reference.** V. Kraevoy, A. Sheffer, A. Shamir, and D. Cohen-Or. [*Non-homogeneous Resizing of Complex Models*](https://doi.org/10.1145/1409060.1409064). ACM Transactions on Graphics, 2008.

### External methods

| Wood table · Depth +20% | Stone table lamp · Height +20% |
| :--- | :--- |
| ![Wood table RGB EPIs with labeled method rows and semantic-height columns](docs/assets/case-gallery/labeled/comparison/wood-table/depth_p20.webp) | ![Stone table lamp RGB EPIs with labeled method rows and semantic-height columns](docs/assets/case-gallery/labeled/comparison/stone-lamp/height_p20.webp) |

### Control mechanism ablation

| White bar stool · Height +40% | Globe wall lamp · Height −40% |
| :--- | :--- |
| ![White bar stool control ablation with labeled method rows and view columns](docs/assets/case-gallery/labeled/ablation/white-stool.webp) | ![Globe wall lamp control ablation with labeled method rows and view columns](docs/assets/case-gallery/labeled/ablation/globe-lamp.webp) |

## Review artifact scope

The included CPU demo verifies the released geometric components of ShapeSync. It starts from a procedurally generated proxy mesh, applies a requested width, depth, or height ratio using DAAW, fixes the cameras over the complete allowed condition set, and exports shaded, normal-RGB, and position-RGB six-view renderings.

This anonymous artifact intentionally does **not** distribute the paper benchmark, commercial product imagery, complete experiment repository, model checkpoints, or large-scale inference/evaluation pipeline. The full implementation, benchmark construction tools, trained artifacts where redistribution is permitted, and complete qualitative results will be released after publication.

## Coordinate and view convention

- `+X`: width
- `+Y`: depth
- `+Z`: height
- front camera: located on `-Y`, looking toward the object
- standard view order: `front, right, back, left, top, bottom`

The demo normalizes the longest source extent to `1.0`. For the predefined condition set

```text
baseline, width/depth/height × {0.8, 1.2}
```

and safety margin `m = 1.16`, all views and variants share the same projection range:

```text
1.0 × 1.2 × 1.16 = 1.392
```

The camera is computed once and is not refitted for an individual target condition.

## Quick start

Python 3.10 or newer is recommended.

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python run_demo.py --axis width --scale 1.2 --output outputs/width_p20
```

Try a negative height condition:

```bash
python run_demo.py --axis height --scale 0.8 --output outputs/height_m20
```

Run the verification tests:

```bash
pytest -q
```

## Demo outputs

Each run writes:

```text
outputs/<condition>/
├── source_normalized.obj
├── target_detail_aware.obj
├── diagnostics.json
├── camera.json
├── comparison.png
├── baseline/shaded/{front,right,back,left,top,bottom}.png
└── target/{shaded,normal_rgb,position_rgb}/...
```

`diagnostics.json` records the exact source/target extents, local axis scales, monotonicity check, optimizer residual, and detail-distortion value.

## Minimal API

```python
from dimratio.daaw import transform_by_axis_scales

warped_vertices, diagnostics = transform_by_axis_scales(
    vertices,
    faces,
    {"width": 1.2, "depth": 1.0, "height": 1.0},
    mode="detail_aware",
    normals=vertex_normals,
)
```

## Anonymity and release statement

The repository contains no author names, affiliations, private server paths, credentials, dataset account information, or identifying metadata. During peer review, please keep the repository history anonymous as well.

The complete codebase and evaluation resources will be released after publication.
