# Sanzo Wada Color Explorer — Module Dependency Graph
*Auto-generated on 2026-11-30 via `npm run map`*

**Status:** Zero circular dependencies detected.

```mermaid
graph TD
  src_data_fallback_colors_js["src/data/fallback-colors.js"]
  src_lib_archive_loader_js["src/lib/archive-loader.js"]
  src_lib_color_math_js["src/lib/color-math.js"]
  src_lib_sanzo_library_js["src/lib/sanzo-library.js"]
  src_lib_split_visualizer_js["src/lib/split-visualizer.js"]
  src_main_js["src/main.js"]
  src_ui_clipboard_js["src/ui/clipboard.js"]
  src_ui_modal_js["src/ui/modal.js"]
  src_ui_render_combinations_js["src/ui/render-combinations.js"]
  src_ui_render_slots_js["src/ui/render-slots.js"]
  src_ui_render_swatches_js["src/ui/render-swatches.js"]
  src_ui_render_visualizer_js["src/ui/render-visualizer.js"]
  src_lib_archive_loader_js --> src_data_fallback_colors_js
  src_lib_sanzo_library_js --> src_data_fallback_colors_js
  src_lib_sanzo_library_js --> src_lib_color_math_js
  src_lib_split_visualizer_js --> src_lib_color_math_js
  src_main_js --> src_lib_archive_loader_js
  src_main_js --> src_lib_sanzo_library_js
  src_main_js --> src_ui_clipboard_js
  src_main_js --> src_ui_modal_js
  src_main_js --> src_ui_render_combinations_js
  src_main_js --> src_ui_render_slots_js
  src_main_js --> src_ui_render_swatches_js
  src_main_js --> src_ui_render_visualizer_js
  src_ui_modal_js --> src_lib_color_math_js
  src_ui_render_combinations_js --> src_lib_color_math_js
  src_ui_render_slots_js --> src_lib_color_math_js
  src_ui_render_swatches_js --> src_lib_color_math_js
  src_ui_render_visualizer_js --> src_lib_color_math_js
  src_ui_render_visualizer_js --> src_lib_split_visualizer_js
```
