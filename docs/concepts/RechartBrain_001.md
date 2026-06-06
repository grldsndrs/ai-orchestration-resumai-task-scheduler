

# SOURCE: https://recharts.github.io/en-US/api
---
Title: AreaChart | Recharts

Markdown Content:

Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

The gap between two bars in the same category.

DEFAULT: `4`

The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

This uses the same `BaseValue` resolution as the `baseValue` prop on ``, but acts as a fallback: item-level `Area.baseValue` takes precedence over the chart-level `baseValue`.

Ignored for stacked areas and for ranged areas where `dataKey` already returns `[min, max]` tuples.

Examples:

The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

Examples:

The height of chart container. Can be a number or a percent string like "100%".

The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"horizontal"`

Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

Examples:

The maximum width of all the bars in a horizontal BarChart, or maximum height in a vertical BarChart.

If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

Examples:

If `false`, stacked items will be rendered left to right. If `true`, stacked items will be rendered right to left.

Render direction affects SVG layering, not x position.

DEFAULT: `false`

The ARIA role for the chart, which provides semantic information for screen reader users.

The type of offset function used to generate the lower and upper values in the series array. The types are built-in offsets in d3-shape. Only applicable for stacked Area or Bar charts. Has no effect when the stackId prop is not set on Area or Bar components.

DEFAULT: `"none"`

Examples:

*   [https://d3js.org/d3-shape/stack#stack_offset](https://d3js.org/d3-shape/stack#stack_offset)

Examples:

Charts with the same syncId will synchronize Tooltip and Brush events.

Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

If and where the chart should appear in the tab order

Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

The width of chart container. Can be a number or a percent string like "100%".

The customized event handler of click in this chart.

The customized event handler of contextmenu in this chart.

The customized event handler of dblclick in this chart.

The customized event handler of mousedown in this chart.

The customized event handler of mouseenter in this chart.

The customized event handler of mouseleave in this chart.

The customized event handler of mousemove in this chart.

The customized event handler of mouseup in this chart.

The customized event handler of touchend in this chart.

The customized event handler of touchmove in this chart.

The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/AreaChart
---
Title: AreaChart | Recharts

Markdown Content:

Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

The gap between two bars in the same category.

DEFAULT: `4`

The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

This uses the same `BaseValue` resolution as the `baseValue` prop on ``, but acts as a fallback: item-level `Area.baseValue` takes precedence over the chart-level `baseValue`.

Ignored for stacked areas and for ranged areas where `dataKey` already returns `[min, max]` tuples.

Examples:

The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

Examples:

The height of chart container. Can be a number or a percent string like "100%".

The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"horizontal"`

Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

Examples:

The maximum width of all the bars in a horizontal BarChart, or maximum height in a vertical BarChart.

If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

Examples:

If `false`, stacked items will be rendered left to right. If `true`, stacked items will be rendered right to left.

Render direction affects SVG layering, not x position.

DEFAULT: `false`

The ARIA role for the chart, which provides semantic information for screen reader users.

The type of offset function used to generate the lower and upper values in the series array. The types are built-in offsets in d3-shape. Only applicable for stacked Area or Bar charts. Has no effect when the stackId prop is not set on Area or Bar components.

DEFAULT: `"none"`

Examples:

*   [https://d3js.org/d3-shape/stack#stack_offset](https://d3js.org/d3-shape/stack#stack_offset)

Examples:

Charts with the same syncId will synchronize Tooltip and Brush events.

Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

If and where the chart should appear in the tab order

Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

The width of chart container. Can be a number or a percent string like "100%".

The customized event handler of click in this chart.

The customized event handler of contextmenu in this chart.

The customized event handler of dblclick in this chart.

The customized event handler of mousedown in this chart.

The customized event handler of mouseenter in this chart.

The customized event handler of mouseleave in this chart.

The customized event handler of mousemove in this chart.

The customized event handler of mouseup in this chart.

The customized event handler of touchend in this chart.

The customized event handler of touchmove in this chart.

The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/BarChart
---
Title: BarChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

*   Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

This uses the same `BaseValue` resolution as the `baseValue` prop on ``, but acts as a fallback: item-level `Area.baseValue` takes precedence over the chart-level `baseValue`.

Ignored for stacked areas and for ranged areas where `dataKey` already returns `[min, max]` tuples.

Examples:

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

Examples:

*   The height of chart container. Can be a number or a percent string like "100%".

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"horizontal"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

Examples:

*   The maximum width of all the bars in a horizontal BarChart, or maximum height in a vertical BarChart.

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

Examples:

*   If `false`, stacked items will be rendered left to right. If `true`, stacked items will be rendered right to left.

Render direction affects SVG layering, not x position.

DEFAULT: `false`

*   The ARIA role for the chart, which provides semantic information for screen reader users.

*   The type of offset function used to generate the lower and upper values in the series array. The types are built-in offsets in d3-shape. Only applicable for stacked Area or Bar charts. Has no effect when the stackId prop is not set on Area or Bar components.

DEFAULT: `"none"`

Examples:

*   [https://d3js.org/d3-shape/stack#stack_offset](https://d3js.org/d3-shape/stack#stack_offset)

Examples:

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/LineChart
---
Title: LineChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

*   Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

This uses the same `BaseValue` resolution as the `baseValue` prop on ``, but acts as a fallback: item-level `Area.baseValue` takes precedence over the chart-level `baseValue`.

Ignored for stacked areas and for ranged areas where `dataKey` already returns `[min, max]` tuples.

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

*   The height of chart container. Can be a number or a percent string like "100%".

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"horizontal"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

*   The maximum width of all the bars in a horizontal BarChart, or maximum height in a vertical BarChart.

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

*   If `false`, stacked items will be rendered left to right. If `true`, stacked items will be rendered right to left.

Render direction affects SVG layering, not x position.

DEFAULT: `false`

*   The ARIA role for the chart, which provides semantic information for screen reader users.

*   The type of offset function used to generate the lower and upper values in the series array. The types are built-in offsets in d3-shape. Only applicable for stacked Area or Bar charts. Has no effect when the stackId prop is not set on Area or Bar components.

DEFAULT: `"none"`

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/ComposedChart
---
Title: ComposedChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

*   Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

This uses the same `BaseValue` resolution as the `baseValue` prop on ``, but acts as a fallback: item-level `Area.baseValue` takes precedence over the chart-level `baseValue`.

Ignored for stacked areas and for ranged areas where `dataKey` already returns `[min, max]` tuples.

Examples:

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

Examples:

*   The height of chart container. Can be a number or a percent string like "100%".

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"horizontal"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

Examples:

*   The maximum width of all the bars in a horizontal BarChart, or maximum height in a vertical BarChart.

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

Examples:

*   If `false`, stacked items will be rendered left to right. If `true`, stacked items will be rendered right to left.

Render direction affects SVG layering, not x position.

DEFAULT: `false`

*   The ARIA role for the chart, which provides semantic information for screen reader users.

*   The type of offset function used to generate the lower and upper values in the series array. The types are built-in offsets in d3-shape. Only applicable for stacked Area or Bar charts. Has no effect when the stackId prop is not set on Area or Bar components.

DEFAULT: `"none"`

Examples:

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/PieChart
---
Title: PieChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

Examples:

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The x-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of width.

DEFAULT: `"50%"`

*   The y-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of height.

DEFAULT: `"50%"`

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

*   Angle, in degrees, at which the chart should end.

DEFAULT: `360`

*   The height of chart container. Can be a number or a percent string like "100%".

*   The inner radius of the chart. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

DEFAULT: `0`

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"centric"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

*   The outer radius of the chart. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

DEFAULT: `"80%"`

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

Examples:

*   DEFAULT: `false`

*   DEFAULT: `"none"`

*   Angle in degrees from which the chart should start.

DEFAULT: `0`

Examples:

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/RadarChart
---
Title: RadarChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The x-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of width.

DEFAULT: `"50%"`

*   The y-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of height.

DEFAULT: `"50%"`

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

*   Angle, in degrees, at which the chart should end.

DEFAULT: `-270`

*   The height of chart container. Can be a number or a percent string like "100%".

*   The inner radius of the chart. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

DEFAULT: `0`

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"centric"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

*   The outer radius of the chart. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

DEFAULT: `"80%"`

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

*   DEFAULT: `false`

*   DEFAULT: `"none"`

*   Angle in degrees from which the chart should start.

DEFAULT: `90`

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/RadialBarChart
---
Title: RadialBarChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The x-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of width.

DEFAULT: `"50%"`

*   The y-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of height.

DEFAULT: `"50%"`

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

*   Angle, in degrees, at which the chart should end.

DEFAULT: `360`

*   The height of chart container. Can be a number or a percent string like "100%".

*   The inner radius of the chart. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

DEFAULT: `0`

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"radial"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

*   The outer radius of the chart. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

DEFAULT: `"80%"`

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

*   DEFAULT: `false`

*   DEFAULT: `"none"`

*   Angle in degrees from which the chart should start.

DEFAULT: `0`

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/ScatterChart
---
Title: ScatterChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

*   Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

This uses the same `BaseValue` resolution as the `baseValue` prop on ``, but acts as a fallback: item-level `Area.baseValue` takes precedence over the chart-level `baseValue`.

Ignored for stacked areas and for ranged areas where `dataKey` already returns `[min, max]` tuples.

Examples:

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

*   The height of chart container. Can be a number or a percent string like "100%".

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"horizontal"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

Examples:

*   The maximum width of all the bars in a horizontal BarChart, or maximum height in a vertical BarChart.

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

Examples:

*   If `false`, stacked items will be rendered left to right. If `true`, stacked items will be rendered right to left.

Render direction affects SVG layering, not x position.

DEFAULT: `false`

*   The ARIA role for the chart, which provides semantic information for screen reader users.

*   The type of offset function used to generate the lower and upper values in the series array. The types are built-in offsets in d3-shape. Only applicable for stacked Area or Bar charts. Has no effect when the stackId prop is not set on Area or Bar components.

DEFAULT: `"none"`

Examples:

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/FunnelChart
---
Title: FunnelChart | Recharts

Markdown Content:
*   Turn on accessibility support for keyboard-only and screen reader users.

DEFAULT: `true`

*   The gap between two bar categories, which can be a percent value or a fixed value.

DEFAULT: `"10%"`

*   The gap between two bars in the same category.

DEFAULT: `4`

*   The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

*   Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

This uses the same `BaseValue` resolution as the `baseValue` prop on ``, but acts as a fallback: item-level `Area.baseValue` takes precedence over the chart-level `baseValue`.

Ignored for stacked areas and for ranged areas where `dataKey` already returns `[min, max]` tuples.

*   The CSS cursor style applied to the chart container. Useful for setting the mouse cursor when hovering over the chart (e.g. `"pointer"`, `"crosshair"`).

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

*   The height of chart container. Can be a number or a percent string like "100%".

*   The layout of chart defines the orientation of axes, graphical items, and tooltip.

DEFAULT: `"horizontal"`

*   Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

*   The maximum width of all the bars in a horizontal BarChart, or maximum height in a vertical BarChart.

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

*   If `false`, stacked items will be rendered left to right. If `true`, stacked items will be rendered right to left.

Render direction affects SVG layering, not x position.

DEFAULT: `false`

*   The ARIA role for the chart, which provides semantic information for screen reader users.

*   The type of offset function used to generate the lower and upper values in the series array. The types are built-in offsets in d3-shape. Only applicable for stacked Area or Bar charts. Has no effect when the stackId prop is not set on Area or Bar components.

DEFAULT: `"none"`

*   Charts with the same syncId will synchronize Tooltip and Brush events.

*   Customize how the charts will synchronize tooltips and brushes.`index`: synchronize using the data index in the data array. Index expects that all data has the same length.`value`: synchronize using the data value on categorical axis (categorical: XAxis in horizontal layout, YAxis in vertical layout). function: a custom sync method which receives tick and data as argument and returns an index.

DEFAULT: `"index"`

*   If and where the chart should appear in the tab order

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".

*   The customized event handler of click in this chart.

*   The customized event handler of dblclick in this chart.

*   The customized event handler of mousedown in this chart.

*   The customized event handler of mouseenter in this chart.

*   The customized event handler of mouseleave in this chart.

*   The customized event handler of mousemove in this chart.

*   The customized event handler of mouseup in this chart.

*   The customized event handler of touchend in this chart.

*   The customized event handler of touchmove in this chart.

*   The customized event handler of touchstart in this chart.



# SOURCE: https://recharts.github.io/en-US/api/Treemap
---
Title: Treemap | Recharts

Markdown Content:

Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `0`

Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `1500`

The type of easing function.

DEFAULT: `"linear"`

**Deprecated:** unused prop, doesn't do anything, use `key` instead

The treemap will try to keep every single rectangle's aspect ratio near the aspectRatio given.

DEFAULT: `1.618033988749895`

If set to a React element, the option is the customized React element of rendering the content. If set to a function, the function will be called to render the content.

The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

If the `children` property is present on an element, it will be treated as a nested treemap.

Decides how to extract the value of this Treemap from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of this Treemap.

DEFAULT: `"value"`

The height of chart container. Can be a number or a percent string like "100%".

If set false, animation of treemap will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

DEFAULT: `"auto"`

Name represents each sector in the tooltip. This allows you to extract the name from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the name.

DEFAULT: `"name"`

The gap between the nodes.

Adds spacing between sibling nodes at the same depth level. This does not inset children from their parent boundary.

DEFAULT: `0`

The inset between a parent node and its child nodes.

Insets a parent node's available area before laying out its children. This creates space between a parent boundary and its child nodes.

DEFAULT: `0`

Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

The type of treemap to render.

*   'flat': Renders the entire treemap at once, with all leaf nodes visible.
*   'nest': Renders an interactive, nested treemap. Clicking on a parent node will "zoom in" to show its children, and a breadcrumb navigation will be displayed to allow navigating back up the hierarchy.

DEFAULT: `"flat"`

The width of chart container. Can be a number or a percent string like "100%".

The customized event handler of animation end

The customized event handler of animation start



# SOURCE: https://recharts.github.io/en-US/api/Sankey
---
Title: Sankey | Recharts

Markdown Content:

The source data, including the array of nodes, and the relationships, represented by links.

Note that Sankey requires a specific data structure. Each node should have a unique index in the nodes array, and each link should reference these nodes by their indices. This is different from other chart types in Recharts, which accept arbitrary data.

FORMAT:

```
nodes: [
{ name: 'Visit' },
{ name: 'Direct-Favourite' },
{ name: 'Page-Click' },
{ name: 'Detail-Favourite' },
{ name: 'Lost' },
links: [
{ source: 0, target: 1, value: 3728.3 },
{ source: 0, target: 2, value: 354170 },
{ source: 2, target: 3, value: 62429 },
{ source: 2, target: 4, value: 291741 },
```

If set to 'justify', the start nodes will be aligned to the left edge of the chart and the end nodes will be aligned to the right edge of the chart. If set to 'left', the start nodes will be aligned to the left edge of the chart.

DEFAULT: `"justify"`

dataKey prop in Sankey defines which key in the link objects represents the value of the link _in Tooltip only_.

Unlike other charts where dataKey is used to extract values from the data array, in Sankey charts, the value of each link is directly taken from the 'value' property of the link objects.

DEFAULT: `"value"`

The height of chart container. Can be a number or a percent string like "100%".

The number of the iterations between the links

DEFAULT: `32`

If set an object, the option is the configuration of links. If set a React element, the option is the custom react element of drawing the links.

FORMAT:

```

```

The curvature of width

DEFAULT: `0.5`

Empty space around the container.

DEFAULT: `{"top":5,"right":5,"bottom":5,"left":5}`

Name represents each sector in the tooltip. This allows you to extract the name from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the name.

DEFAULT: `"name"`

If set an object, the option is the configuration of nodes. If set a React element, the option is the custom react element of drawing the nodes.

FORMAT:

```

```

The padding between the nodes

DEFAULT: `10`

The width of node

DEFAULT: `10`

Whether to sort the nodes on the y axis, or to display them as user-defined.

DEFAULT: `true`

Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

Controls the vertical spacing of nodes within a depth. 'justify' distributes nodes evenly and balances link paths, while 'top' positions the group starting from the top edge of the chart.

DEFAULT: `"justify"`

The width of chart container. Can be a number or a percent string like "100%".

The customized event handler of click on the area in this group

The customized event handler of mouseenter on the area in this group

The customized event handler of mouseleave on the area in this group



# SOURCE: https://recharts.github.io/en-US/api/SunburstChart
---
Title: SunburstChart | Recharts

Markdown Content:
### SunburstChart

#### Child Components

SunburstChart provides context for these components:

*   ``

#### Props

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

`data={[{ name: 'a', value: 12, fill: '#8884d8' }, { name: 'b', value: 5, fill: '#83a6ed' }]}`

*   The x-coordinate of center in pixels. If undefined, it will be set to half of the chart width.

*   The y-coordinate of center in pixels. If undefined, it will be set to half of the chart height.

*   Decides how to extract value from the data.

DEFAULT: `"value"`

*   Angle, in degrees, at which the chart should end.

DEFAULT: `360`

*   DEFAULT: `"#333"`

*   The height of chart container. Can be a number or a percent string like "100%".

*   The radius of the inner circle at the center of the chart.

DEFAULT: `50`

*   Name represents each sector in the tooltip. This allows you to extract the name from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the name.

DEFAULT: `"name"`

*   Outermost edge of the chart. Defaults to the max possible radius for a circle inscribed in the chart container

*   Distance between sectors.

DEFAULT: `2`

*   If true, then it will listen to container size changes and adapt the SVG chart accordingly. If false, then it renders the chart at the specified width and height and will stay that way even if the container size changes.

This is similar to ResponsiveContainer but without the need for an extra wrapper component. The `responsive` prop also uses standard CSS sizing rules, instead of custom resolution logic (like ResponsiveContainer does).

DEFAULT: `false`

*   Padding between each hierarchical level.

DEFAULT: `2`

*   Angle in degrees from which the chart should start.

DEFAULT: `0`

*   DEFAULT: `"#FFF"`

*   An object with svg text options to control the appearance of the chart labels.

DEFAULT: `{"fontWeight":"bold","paintOrder":"stroke fill","fontSize":".75rem","stroke":"#FFF","fill":"black","pointerEvents":"none"}`

*   Decides the time interval to throttle events. Only events defined in `throttledEvents` prop are throttled. All other events are executed immediately/synchronously.

Options:

*   `number`: the time interval in milliseconds
*   `'raf'`: use requestAnimationFrame to schedule updates.

DEFAULT: `"raf"`

*   Defines which events should be throttled. Events not in this list will not be throttled.

Use the special value `'all'` to throttle all events. Empty array means no events are throttled.

Use the prop `throttleDelay` to define the throttling interval.

If an event is on this list, then you lose the opportunity to access the event synchronously. Which means that if you want to call `e.preventDefault()` or `e.stopPropagation()` inside the event handler, then that event handler must not be in this list.

DEFAULT: `["mousemove","touchmove","pointermove","scroll","wheel"]`

*   The width of chart container. Can be a number or a percent string like "100%".



# SOURCE: https://recharts.github.io/en-US/api/ResponsiveContainer
---
Title: ResponsiveContainer | Recharts

Markdown Content:
# ResponsiveContainer | Recharts

Menu

*   Guide

*   Examples

### ResponsiveContainer

The `ResponsiveContainer` component is a container that adjusts its width and height based on the size of its parent element. It is used to create responsive charts that adapt to different screen sizes.

#### Related Links

Copy to clipboard Edit Open in StackBlitz

import { ResponsiveContainer,AreaChart,ReferenceLine,Area,XAxis,YAxis,CartesianGrid,Tooltip } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

export const ResponsiveContainerExample= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => (

export default ResponsiveContainerExample;

Inspect Hook:

useChartWidth: 940

useChartHeight: 500

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Child Components

ResponsiveContainer provides context for these components:

*   ``

#### Props

The content of the container. It can contain multiple charts, and then they will all share the same dimensions.

Examples:

width / height. If specified, the height will be calculated by width / aspect.

The HTML element's class name

If specified a positive number, debounced function will be used to handle the resize event.

DEFAULT: `0`

The height of chart container. Can be a number or a percent string like "100%".

DEFAULT: `"100%"`

Unique identifier of this component. Used as an HTML attribute `id`.

The initial width and height of the container.

DEFAULT: `{"width":-1,"height":-1}`

The maximum height of the container. It can be a number.

The minimum height of the container.

The minimum width of the container.

DEFAULT: `0`

The style of the container.

The width of chart container. Can be a number or a percent string like "100%".

DEFAULT: `"100%"`

If specified provides a callback providing the updated chart width and height values.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Legend
---
Title: Legend | Recharts

Markdown Content:

Horizontal alignment of the whole Legend container:

*   `left`: shows the Legend to the left of the chart, and chart width reduces automatically to make space for it.
*   `right` shows the Legend to the right of the chart, and chart width reduces automatically.
*   `center` shows the Legend in the middle of chart, and chart width remains unchanged.

The exact behavior changes depending on 'verticalAlign' prop.

DEFAULT: `"center"`

Renders the content of the legend.

This should return HTML elements, not SVG elements.

*   If set to a React element, this element will be cloned and extra props will be passed in.
*   If set to a function, the function will be called and should return HTML elements.

FORMAT:

```

```

Function to customize how content is serialized before rendering.

This should return HTML elements, or strings.

FORMAT:

```
(value, entry, index) => {value}
https://codesandbox.io/s/legend-formatter-rmzp9
```

Height of the legend. Accept CSS style string values like `100%` or `fit-content`, or number values like `400`.

The size of icon in each legend item.

DEFAULT: `14`

The type of icon in each legend item.

The color of the icon when the item is inactive.

DEFAULT: `"#ccc"`

Sorts Legend items. Defaults to `value` which means it will sort alphabetically by the label.

If `null` is provided then the payload is not sorted. Be aware that without sort, the order of items may change between renders!

DEFAULT: `"value"`

The style of each text label which is a span element.

DEFAULT: `{}`

The layout of legend items inside the legend container.

DEFAULT: `"horizontal"`

If portal is defined, then Legend will use this element as a target for rendering using React Portal.

If this is undefined then Legend renders inside the recharts-wrapper element.

The alignment of the whole Legend container:

*   `bottom`: shows the Legend below chart, and chart height reduces automatically to make space for it.
*   `top`: shows the Legend above chart, and chart height reduces automatically.
*   `middle`: shows the Legend in the middle of chart, covering other content, and chart height remains unchanged. The exact behavior changes depending on `align` prop.

DEFAULT: `"bottom"`

Examples:

Width of the legend. Accept CSS style string values like `100%` or `fit-content`, or number values like `400`.

CSS styles to be applied to the wrapper `div` element.

The customized event handler of click on the items in this group

The customized event handler of mouseenter on the items in this group

FORMAT:

The customized event handler of mouseleave on the items in this group

FORMAT:



# SOURCE: https://recharts.github.io/en-US/api/DefaultLegendContent
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### DefaultLegendContent

You can use this component to customize the content of the legend, or you can provide your own completely independent content.

#### Related Links

#### Props

Horizontal alignment of the whole Legend container:

*   `left`: shows the Legend to the left of the chart, and chart width reduces automatically to make space for it.
*   `right` shows the Legend to the right of the chart, and chart width reduces automatically.
*   `center` shows the Legend in the middle of chart, and chart width remains unchanged.

The exact behavior changes depending on 'verticalAlign' prop.

DEFAULT: `"center"`

Function to customize how content is serialized before rendering.

This should return HTML elements, or strings.

FORMAT:

```
(value, entry, index) => {value}
https://codesandbox.io/s/legend-formatter-rmzp9
```

The size of icon in each legend item.

DEFAULT: `14`

The type of icon in each legend item.

The color of the icon when the item is inactive.

DEFAULT: `"#ccc"`

The style of each text label which is a span element.

DEFAULT: `{}`

The layout of legend items inside the legend container.

DEFAULT: `"horizontal"`

DefaultLegendContent.payload is omitted from Legend props. A custom payload can be passed here if desired, or it can be passed from the Legend "content" callback.

Examples:

Vertical alignment of the whole Legend container:

*   `bottom`: shows the Legend below chart, and chart height reduces automatically to make space for it.
*   `top`: shows the Legend above chart, and chart height reduces automatically.
*   `middle`: shows the Legend in the middle of chart, covering other content, and chart height remains unchanged. The exact behavior changes depending on `align` prop.

DEFAULT: `"middle"`

The customized event handler of click on the items in this group

The customized event handler of mouseenter on the items in this group

FORMAT:

The customized event handler of mouseleave on the items in this group

FORMAT:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Tooltip
---
Title: Recharts

Published Time: Thu, 14 May 2026 13:33:01 GMT

Markdown Content:
*   If true, then Tooltip is always displayed, once an activeIndex is set by mouse over, or programmatically. If false, then Tooltip is never displayed. If undefined, Recharts will control when the Tooltip displays. This includes mouse and keyboard controls.

*   This option allows the tooltip to extend beyond the viewBox of the chart itself.

DEFAULT: `{"x":false,"y":false}`

*   Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `400`

*   The type of easing function.

DEFAULT: `"ease"`

*   Tooltip always attaches itself to the "Tooltip" axis. Which axis is it? Depends on the layout:

*   horizontal layout -> X axis
*   vertical layout -> Y axis
*   radial layout -> radial axis
*   centric layout -> angle axis

Tooltip will use the default axis for the layout, unless you specify an axisId.

DEFAULT: `0`

*   Renders the content of the tooltip.

This should return HTML elements, not SVG elements.

*   If set to a React element, this element will be cloned and extra props will be passed in.
*   If set to a function, the function will be called and should return HTML elements.

Examples:

*   The style of tooltip content which is a dom element.

DEFAULT: `{}`

*   If set false, no cursor will be drawn when tooltip is active. If set a object, the option is the configuration of cursor. If set a React element, the option is the custom react element of drawing cursor.

DEFAULT: `true`

Examples:

Examples:

*   When an item of the payload has value null or undefined, this item won't be displayed.

DEFAULT: `true`

*   Function to customize the value in the tooltip. If you return an array, the first entry will be the formatted "value", and the second entry will be the formatted "name"

*   If true, the tooltip will display information about hidden series. Defaults to false. Interacting with the hide property of Area, Bar, Line, Scatter.

DEFAULT: `false`

*   If set false, animation of tooltip will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

*   Sorts tooltip items. Defaults to 'name' which means it sorts alphabetically by graphical item`name` property.

DEFAULT: `"name"`

*   The style of default tooltip content item which is a li element.

DEFAULT: `{}`

*   The formatter function of label in tooltip.

*   The style of default tooltip label which is a p element.

DEFAULT: `{}`

*   The offset size between the position of tooltip and the mouse cursor position. When a number is provided, the same offset is applied to both x and y axes.

When a Coordinate object is provided, you can specify different offsets for each axis (x and y as numbers)

DEFAULT: `10`

*   If portal is defined, then Tooltip will use this element as a target for rendering using React Portal:[https://react.dev/reference/react-dom/createPortal](https://react.dev/reference/react-dom/createPortal)

If this is undefined then Tooltip renders inside the recharts-wrapper element.

*   If this field is set, the tooltip will be displayed at the specified position regardless of the mouse position.

You can set a single field (x or y) and let the other field be calculated automatically based on the mouse position.

*   DEFAULT: `{"x":false,"y":false}`

*   The separator between name and value.

DEFAULT: `" : "`

*   Defines whether the tooltip is reacting to the current data point, or to all data points at the current axis coordinate.

*   `true`: tooltip will appear on top of all bars on an axis tick.
*   `false`: tooltip will appear on individual bars.

Different chart types allow different modes, and have different defaults.

*   If `hover` then the Tooltip shows on mouse enter and hides on mouse leave.

If `click` then the Tooltip shows after clicking and stays active.

DEFAULT: `"hover"`

*   DEFAULT: `false`

*   CSS styles to be applied to the wrapper `div` element.

DEFAULT: `{}`



# SOURCE: https://recharts.github.io/en-US/api/DefaultTooltipContent
---
Title: Recharts

Markdown Content:
### DefaultTooltipContent

You can use this component to customize the content of the tooltip, or you can provide your own completely independent content.

#### Props

DEFAULT: `false`

DEFAULT: `{"margin":0,"padding":10,"backgroundColor":"#fff","border":"1px solid #ccc","whiteSpace":"nowrap"}`

DEFAULT: `{"display":"block","paddingTop":4,"paddingBottom":4,"color":"#000"}`

DEFAULT: `{}`

DEFAULT: `" : "`



# SOURCE: https://recharts.github.io/en-US/api/useIsTooltipActive
---
Title: useIsTooltipActive | Recharts

Markdown Content:
# useIsTooltipActive | Recharts

Menu

*   Guide

*   Examples

### useIsTooltipActive

Returns false if the Tooltip is not active or if used outside a chart context.

Recharts only allows one Tooltip per chart, so this hook does not take any parameters. Weird things may happen if you have multiple Tooltip components in the same chart so please don't do that.

Available since Recharts 3.7

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`boolean`

True if the Tooltip is active, false otherwise.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useActiveTooltipCoordinate
---
Title: useActiveTooltipCoordinate | Recharts

Markdown Content:
# useActiveTooltipCoordinate | Recharts

Menu

*   Guide

*   Examples

### useActiveTooltipCoordinate

Returns undefined if there is no active user interaction or if used outside a chart context.

Recharts only allows one Tooltip per chart, so this hook does not take any parameters. Weird things may happen if you have multiple Tooltip components in the same chart so please don't do that.

Available since Recharts 3.7

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`Coordinate | undefined`

The coordinate of the active Tooltip, or undefined.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useActiveTooltipDataPoints
---
Title: useActiveTooltipDataPoints | Recharts

Markdown Content:
# useActiveTooltipDataPoints | Recharts

Menu

*   Guide

*   Examples

### useActiveTooltipDataPoints

Returns the currently active data points being displayed in the Tooltip. Active means that it is currently visible; this hook will return `undefined` if there is no current interaction.

This follows the `` props, if the Tooltip element is present in the chart. If there is no `` then this hook will follow the default Tooltip props.

Data point is whatever you pass as an input to the chart using the `data=` prop.

This returns an array because a chart can have multiple graphical items in it (multiple Lines for example) and tooltip with `shared=` will display all items at the same time.

Returns undefined when used outside a chart context.

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

`undefined`

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`Array | undefined`

Data points that are currently visible in a Tooltip

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useActiveTooltipLabel
---
Title: useActiveTooltipLabel | Recharts

Markdown Content:
# useActiveTooltipLabel | Recharts

Menu

*   Guide

*   Examples

### useActiveTooltipLabel

Returns the active tooltip label. The label is one of the values from the chart data, and is used to display in the tooltip content.

Returns undefined if there is no active user interaction or if used outside a chart context

Available since Recharts 3.0

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

`undefined`

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`number | string | undefined`

ActiveLabel

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Cell
---
Title: Cell | Recharts

Markdown Content:
# Cell | Recharts

Menu

*   Guide

*   Examples

### Cell

**Deprecated:** This component is deprecated.

Cell component used to define colors and styles of chart elements.

This component is now deprecated and will be removed in Recharts 4.0.

Please use the `shape` prop or `content` prop on the respective chart components to customize the rendering of chart elements instead of using `Cell`.

#### Related Links

Copy to clipboard Edit Open in StackBlitz

import { PieChart,Pie,Sector,PieSectorShapeProps,Label,LabelList,LabelProps } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const CellPieExample= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => (

export default CellPieExample;

Inspect Hook:

useChartWidth: 500

useChartHeight: 500

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

Copy to clipboard Edit Open in StackBlitz

import { BarChart,Bar,Rectangle,BarShapeProps } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const colors= ['#8884d8','#83a6ed','#8dd1e1','#82ca9d','#a4de6c','url(#pattern-checkers)'];

const MyCustomRectangle= (props: BarShapeProps) => {

return;

const CellBarExample= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => (

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Parent Components

Cell consumes context provided by these components:

*   ``

#### Props

The fill color.

The stroke color.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Text
---
Title: Recharts

Markdown Content:
### Text

#### Props

*   Text rotation angle in degrees. Positive values rotate clockwise, negative values rotate counterclockwise.

DEFAULT: `0`

*   When true, enables character-level breaking instead of word-level breaking.

*   false: Text breaks at word boundaries (spaces, tabs, etc.)
*   true: Text can break between any characters, useful for languages without spaces

**Note:** Only effective when `width` is defined to enable line breaking.

DEFAULT: `false`

*   The text content to render. Can be a string or number. Numbers will be converted to strings. undefined or null values will result in no text being rendered.

*   Line height for multi-line text. Can be a number (height in pixels) or a string with CSS units. Used to calculate spacing between lines when text wraps to multiple lines. Also used in verticalAnchor calculations for positioning the text block.

DEFAULT: `"1em"`

*   Maximum number of lines to display when text wrapping is enabled. When text exceeds this limit, it will be truncated with an ellipsis (…).

**Important requirements for ellipsis truncation:**

*   `width` must be defined (no effect when width is undefined)
*   `scaleToFit` must be false (when scaleToFit is true, maxLines is bypassed)
*   Text must actually overflow the specified maxLines or width constraints

**Truncation behavior:**

*   Adds ellipsis (…) at the end of the truncated text
*   Ensures the truncated text + ellipsis fits within the constraints

**Interaction with other props:**

*   When `scaleToFit` is true, this property is ignored
*   Requires `width` to be set for line breaking to occur

*   When true, scales the text to fit within the specified width. The text will be scaled down proportionally to fit the available space.

**Important interactions:**

*   Requires `width` to be defined to have any effect. If width is undefined, scaleToFit does nothing.
*   When enabled, `maxLines` restrictions are bypassed and ellipsis truncation is disabled.
*   Uses the first line's width to calculate the scale factor.
*   The scaling transform is applied as `scale(width / lineWidth)`.

DEFAULT: `false`

*   CSS styles to apply to the text element. These styles are used for text measurement calculations when width constraints or scaleToFit are used. Font-related properties (fontSize, fontFamily, fontWeight, etc.) are particularly important for accurate measurements.

*   Horizontal text alignment within the text element.

*   'start': Text starts at the x coordinate (left-aligned for LTR text)
*   'middle': Text is centered on the x coordinate
*   'end': Text ends at the x coordinate (right-aligned for LTR text)
*   'inherit': Inherits the text-anchor from parent element

**Note:** This controls horizontal alignment only and does not affect RTL text behavior.

DEFAULT: `"start"`

*   Vertical text alignment relative to the y coordinate.

*   'start': Text baseline starts at y coordinate (text appears below the y position)
*   'middle': Text is vertically centered on the y coordinate
*   'end': Text baseline ends at y coordinate (text appears above the y position)

**Note:** This controls vertical positioning only and does not affect RTL (right-to-left) text behavior. The alignment calculation uses capHeight and lineHeight to determine the starting dy offset.

DEFAULT: `"end"`

*   When width is specified, the text will automatically wrap by calculating the width of text.



# SOURCE: https://recharts.github.io/en-US/api/Label
---
Title: Label | Recharts

Markdown Content:
# Label | Recharts

Menu

*   Guide

*   Examples

### Label

#### Related Links

The "position" in view box of Cartesian Coordinates

Copy to clipboard Edit Open in StackBlitz

import { Label,LineChart,PlotArea,Rectangle,usePlotArea } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const LabelCartesianPositions= () => {

return (

top

bottom

left

right

center

insideLeft

insideRight

insideTop

insideBottom

insideTopLeft

insideTopRight

insideBottomLeft

insideBottomRight

export default LabelCartesianPositions;

Inspect Hook:

useChartWidth: 500

useChartHeight: 200

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

The "position" in view box of PieChart

Copy to clipboard Edit Open in StackBlitz

import { LabelList,Pie,PieChart } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const LabelPiePositions= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => (

'center'} />

'inside'} />

'outside'} />

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

The "position" in view box of RadialBarChart

Copy to clipboard Edit Open in StackBlitz

import { LabelList,PolarAngleAxis,RadialBar,RadialBarChart } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const LabelRadialBarPositions= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => (

'insideStart'} />

'insideEnd'} />

'end'} />

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

Copy to clipboard Edit Open in StackBlitz

import { Funnel,FunnelChart,LabelList } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const LabelFunnelPositions= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => {

return (

'custom'} className="custom" />

'center'} />

'right'} />

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

Copy to clipboard Edit Open in StackBlitz

import { Bar,BarChart,CartesianGrid,Label,LabelList,XAxis,YAxis } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Parent Components

Label consumes context provided by these components:

*   ``

#### Props

Text rotation angle in degrees. Positive values rotate clockwise, negative values rotate counterclockwise.

DEFAULT: `0`

The value of label can be set as children or as the `value` prop

FORMAT:

`foo`

Examples:

If set a React element, the option is the custom react element of rendering label. If set a function, the function will be called to render label content.

FORMAT:

```

const renderCustomLabel = (props) => Custom Label;

```

Function to customize how content is serialized before rendering.

Unique identifier of this component. Used as an HTML attribute `id`.

The offset to the specified "position". Direction of the offset depends on the position.

DEFAULT: `5`

The position of label relative to the view box.

DEFAULT: `"middle"`

Examples:

DEFAULT: `false`

The value of label can be set as children or as the `value` prop

FORMAT:

The box of viewing area. Used for positioning. If undefined, viewBox will be calculated based on surrounding context.

Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `2000`

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/LabelList
---
Title: LabelList | Recharts

Markdown Content:
# LabelList | Recharts

Menu

*   Guide

*   Examples

### LabelList

#### Related Links

Copy to clipboard Edit Open in StackBlitz

import { BarChart,Bar,XAxis,YAxis,CartesianGrid,Label,LabelList } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const LabelListChartExample= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => (

export default LabelListChartExample;

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Parent Components

LabelList consumes context provided by these components:

*   ``

#### Props

Text rotation angle in degrees. Positive values rotate clockwise, negative values rotate counterclockwise.

DEFAULT: `0`

The parameter to calculate the view box of label in radial charts.

If set a React element, the option is the customized React element of rendering each label. If set to a function, the function is called once for each item

FORMAT:

Examples:

Decides how to extract the value of each label from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of each label.

If set, then valueAccessor will be ignored.

Scatter requires this prop to be set. Other graphical components will show the same value as the dataKey of the component by default.

Examples:

Function to customize how content is serialized before rendering.

Unique identifier of this component. Used as an HTML attribute `id`.

The offset to the specified "position". Direction of the offset depends on the position.

DEFAULT: `5`

The position of label relative to the view box.

DEFAULT: `"middle"`

Examples:

DEFAULT: `false`

The accessor function to get the value of each label. Is ignored if dataKey is specified.

Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `2000`

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Layer
---
Title: Layer | Recharts

Published Time: Thu, 14 May 2026 13:33:01 GMT

Markdown Content:
# Layer | Recharts

Menu

*   Guide

*   Examples

### Layer

Creates an SVG group element to group other SVG elements.

Useful if you want to apply transformations or styles to a set of elements without affecting other elements in the SVG.

#### Related Links

*   [https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/g](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/g)

#### Props

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Customized
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Customized

**Deprecated:**Just render your components directly. Will be removed in 4.0

Customized component used to be necessary to render custom elements in Recharts 2.x. Starting from Recharts 3.x, all charts are able to render arbitrary elements anywhere, and Customized is no longer needed.

#### Props

Render your components directly, without Customized wrapper. Will be removed in 4.0

FORMAT:

```
Before: `} />`
After: ``
```

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/ZIndexLayer
---
Title: ZIndexLayer | Recharts

Markdown Content:
# ZIndexLayer | Recharts

Menu

*   Guide

*   Examples

### ZIndexLayer

A layer that renders its children into a portal corresponding to the given zIndex. We can't use regular CSS `z-index` because SVG does not support it. So instead, we create separate DOM nodes for each zIndex layer and render the children into the corresponding DOM node using React portals.

This component must be used inside a Chart component.

Available since Recharts 3.4

Copy to clipboard Edit Open in StackBlitz

export default function PrahaMetro() {

return (

<ReferenceDot

x={muzeum.xPos}

y={muzeum.yPos}

label={{

value: muzeum.name,

fill: '#000',

angle: -65,

textAnchor: 'end',

fontWeight: 'bold',

dy: 45,

r={18}

fill={lineC.color}

// one lower zIndex so that these dots render as a background behind the line dots

Inspect Hook:

useChartWidth: 900

useChartHeight: 480

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

Copy to clipboard Edit Open in StackBlitz

import React, { useRef,useEffect,useState } from'react';

import ReactDOM from'react-dom/client';

import { Legend,Pie,PieChart,Tooltip } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

#### Props

Z-Index of this component and its children.

The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex.

If `undefined` or `0`, the content is rendered in the default layer without portals.

The content to render inside this zIndex layer. Undefined children are allowed and will render nothing and will still report the zIndex to the portal system.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/DefaultZIndexes
---
Title: DefaultZIndexes | Recharts

Published Time: Thu, 14 May 2026 13:33:01 GMT

Markdown Content:
// #region Imports, data, and helper functions…// #endregion

export default function PrahaMetro() {

return (

<ReferenceDot

x={muzeum.xPos}

y={muzeum.yPos}

label={{

value: muzeum.name,

fill: '#000',

angle: -65,

textAnchor: 'end',

fontWeight: 'bold',

dy: 45,

r={18}

fill={lineC.color}

// one lower zIndex so that these dots render as a background behind the line dots



# SOURCE: https://recharts.github.io/en-US/api/Surface
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Surface

Renders an SVG element.

All charts already include a Surface component, so you would not normally use this directly.

#### Related Links

*   [https://developer.mozilla.org/en-US/docs/Web/SVG/Element/svg](https://developer.mozilla.org/en-US/docs/Web/SVG/Element/svg)

#### Props

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useMargin
---
Title: useMargin | Recharts

Markdown Content:
# useMargin | Recharts

Menu

*   Guide

*   Examples

### useMargin

Returns `undefined` if used outside a chart context.

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

- [x] Show Overlay on chart

**top**: `5`

**right**: `30`

**bottom**: `5`

**left**: `20`

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`Margin | undefined`

The margin of the chart in pixels, or `undefined` if not in a chart context.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useOffset
---
Title: useOffset | Recharts

Markdown Content:
### useOffset

Returns the offset of the chart in pixels.

Offset defines the blank space between the chart and the plot area. This blank space is occupied by supporting elements like axes, legends, and brushes.

The offset includes:

*   Margins
*   Width and height of the axes
*   Width and height of the legend
*   Brush height

The offset is independent of charts position on the page, meaning it does not change as the chart is scrolled or resized.

It is also independent of the scale and zoom, meaning that as the user zooms in and out, the numbers will not change as the chart gets visually larger or smaller.

This hook must be used within a chart context (inside a ``, ``, etc.). This hook returns `undefined` if used outside a chart context.

Available since Recharts 3.1

*   pv
*   uv

Inspect Hook:

Show Overlay on chart

**top**: `5`

**bottom**: `53`

**left**: `63`

**right**: `30`

#### Return value

`ChartOffset | undefined`

Offset of the chart in pixels, or undefined if used outside a chart context.



# SOURCE: https://recharts.github.io/en-US/api/usePlotArea
---
Title: usePlotArea | Recharts

Markdown Content:
# usePlotArea | Recharts

Menu

*   Guide

*   Examples

### usePlotArea

Plot area is the area where the actual chart data is rendered. This means: bars, lines, scatter points, etc.

The plot area is calculated based on the chart dimensions and the offset.

Plot area `width` and `height` are the dimensions in pixels;`x` and `y` are the coordinates of the top-left corner of the plot area relative to the chart container.

They are also independent of the scale and zoom, meaning that as the user zooms in and out, the plot area dimensions will not change as the chart gets visually larger or smaller.

This hook must be used within a chart context (inside a ``, ``, etc.). This hook returns `undefined` if used outside a chart context.

Available since Recharts 3.1

#### Related Links

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

- [x] Show Overlay on chart

**x**: `63`

**y**: `5`

**width**: `607`

**height**: `375`

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`PlotArea | undefined`

Plot area of the chart in pixels, or undefined if used outside a chart context.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useChartWidth
---
Title: useChartWidth | Recharts

Markdown Content:
# useChartWidth | Recharts

Menu

*   Guide

*   Examples

### useChartWidth

Returns the width of the chart in pixels.

If you are using chart with hardcoded `width` prop, then the width returned will be the same as the `width` prop on the main chart element.

If you are using a chart with a `ResponsiveContainer`, the width will be the size of the chart as the ResponsiveContainer has decided it would be.

If the chart has any axes or legend, the `width` will be the size of the chart including the axes and legend. Meaning: adding axes and legend will not change the width.

The dimensions do not scale, meaning as user zoom in and out, the width number will not change as the chart gets visually larger or smaller.

Returns `undefined` if used outside a chart context.

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`number | undefined`

The width of the chart in pixels, or `undefined` if not in a chart context.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useChartHeight
---
Title: useChartHeight | Recharts

Published Time: Thu, 14 May 2026 13:33:01 GMT

Markdown Content:
# useChartHeight | Recharts

Menu

*   Guide

*   Examples

### useChartHeight

Returns the height of the chart in pixels.

If you are using chart with hardcoded `height` props, then the height returned will be the same as the `height` prop on the main chart element.

If you are using a chart with a `ResponsiveContainer`, the height will be the size of the chart as the ResponsiveContainer has decided it would be.

If the chart has any axes or legend, the `height` will be the size of the chart including the axes and legend. Meaning: adding axes and legend will not change the height.

The dimensions do not scale, meaning as user zoom in and out, the height number will not change as the chart gets visually larger or smaller.

Returns `undefined` if used outside a chart context.

#### Related Links

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`number | undefined`

The height of the chart in pixels, or `undefined` if not in a chart context.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useChartLayout
---
Title: useChartLayout | Recharts

Markdown Content:
# useChartLayout | Recharts

Menu

*   Guide

*   Examples

### useChartLayout

**Deprecated:**

Returns the chart layout as configured by the chart.

Cartesian charts use `horizontal` or `vertical`. Polar charts use `centric` or `radial`.

Returns `undefined` if used outside a chart context.

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`(union of 5 variants)`

The chart layout, or `undefined` if not in a chart context.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/getNiceTickValues
---
Title: getNiceTickValues | Recharts

Markdown Content:
# getNiceTickValues | Recharts

Menu

*   Guide

*   Examples

### getNiceTickValues

Calculate the ticks of an interval. Ticks can appear outside the interval if it makes them more rounded and nice.

#### Return value

`Array`

array of ticks

#### Props

Allow the ticks to be decimals or not

DEFAULT: `"true"`

The algorithm to use for calculating nice ticks.

DEFAULT: `"'auto'"`

The count of ticks

DEFAULT: `"6"`

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/getRelativeCoordinate
---
Title: getRelativeCoordinate | Recharts

Markdown Content:
# getRelativeCoordinate | Recharts

Menu

*   Guide

*   Examples

### getRelativeCoordinate

Computes relative element coordinates from mouse or touch event.

The output coordinates are relative to the top-left corner of the active element (= currentTarget), where the top-left corner is (0, 0). Moving right, the x-coordinate increases, and moving down, the y-coordinate increases.

The coordinates are rounded to the nearest integer and account for CSS transform scale. So element that's scaled will return the same coordinates as element that's not scaled.

In other words: you zoom in or out, numbers stay the same.

This function works with both HTML elements and SVG elements.

It works with both Mouse and Touch events. For Touch events, it returns an array of coordinates, one for each touch point. For Mouse events, it returns a single coordinate object.

Available since Recharts 3.8

#### Related Links

*   x

Copy to clipboard Edit Open in StackBlitz

import {

RelativePointer,

MouseHandlerDataParam,

getRelativeCoordinate,

Area,

AreaChart,

XAxis,

YAxis,

Cross,

useChartWidth,

useChartHeight,

Legend,

Text,

TextProps,

ZIndexLayer,

DefaultZIndexes,

} from'recharts';

import { generateMockData,RechartsDevtools } from'@recharts/devtools';

import { useState,MouseEvent,TouchEvent,useCallback } from'react';

const data=generateMockData(30,123);

const TextWithOutline= (textProps: TextProps) => (

const PixelCrosshair= ({ pointer }: { pointer: RelativePointer|null }) => {

const width=useChartWidth();

const height=useChartHeight();

Inspect Hook:

useChartWidth: 500

useChartHeight: 200

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`RelativePointer`

Coordinates relative to the top-left corner of the element. Single object for Mouse events, array of objects for Touch events.

#### Props

The mouse or touch event from React event handlers (works with both HTML and SVG elements)

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Area
---
Title: Recharts

Markdown Content:
*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

Examples:

*   The active dot is rendered on the closest data point when user interacts with the chart. Options:

*   `false`: dots do not change on user activity; both active and inactive dots follow the`dot` prop (see below)
*   `true`: renders the active dot with default settings
*   `object`: the props of the active dot. This will be merged with the internal calculated props of the active dot
*   `ReactElement`: the custom active dot element
*   `function`: a render function of the custom active dot

DEFAULT: `true`

FORMAT:

```

```

*   Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `0`

*   Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `1500`

*   The type of easing function.

DEFAULT: `"ease"`

*   Configures the starting value used to build the internal baseline for non-ranged, non-stacked areas.

WARNING despite the name `dataMin`|`dataMax` this actually reads the domain instead, so it should rather be`domainMin`|`domainMax`. This looks like a small detail, but it's actually important because domains are usually extended automatically. For example the default numerical domain starts from 0.

*   `number`: uses the corresponding axis value as a flat baseline
*   `dataMin`: uses the minimum of the value-axis domain
*   `dataMax`: uses the maximum of the value-axis domain

Ignored when the area is stacked or when `dataKey` already returns `[min, max]`tuples.

*   Whether to connect the curve across null points.

DEFAULT: `false`

Examples:

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```
*   Renders a circle element at each data point. Options:

*   `false`: no dots are drawn;
*   `true`: renders the dots with default settings;
*   `object`: the props of the dot. This will be merged with the internal calculated props of each dot;
*   `ReactElement`: the custom dot element;
*   `function`: a render function of the custom dot.

DEFAULT: `false`

*   Hides the whole graphical element when true.

Hiding an element is different from removing it from the chart: Hidden graphical elements are still visible in Legend, and can be included in axis domain calculations, depending on`includeHidden` props of your XAxis/YAxis.

DEFAULT: `false`

*   Unique identifier of this component. Used as an HTML attribute `id`, and also to identify this element internally.

If undefined, Recharts will generate a unique ID automatically.

*   If set false, animation of area will be disabled. If set "auto", will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

Examples:

*   Renders one label for each data point. Options:

*   `true`: renders default labels
*   `false`: no labels are rendered
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

*   The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"line"`

*   The name of data. This option will be used in tooltip and legend to represent this graphical item. If no value was set to this option, the value of dataKey will be used alternatively.

*   When two Areas have the same axisId and same stackId, then the two Areas are stacked in the chart.

*   The stroke color. If "none", no line will be drawn.

DEFAULT: `"#3182bd"`

Examples:

*   The pattern of dashes and gaps used to paint the line.

FORMAT:

```
strokeDasharray="5 5"
strokeDasharray={10}
```

Examples:

*   [https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-dasharray](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-dasharray)

*   The width of the stroke

DEFAULT: `1`

*   The interpolation type of curve. Allows custom interpolation function.

DEFAULT: `"linear"`

Examples:

*   [https://d3js.org/d3-shape/curve](https://d3js.org/d3-shape/curve)

*   The unit of data. This option will be used in tooltip.

*   The id of XAxis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

*   The id of YAxis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

*   Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `100`

*   The customized event handler of animation end

*   The customized event handler of animation start

*   The customized event handler of click on the curve

*   The customized event handler of mousedown on the curve

*   The customized event handler of mouseenter on the curve

*   The customized event handler of mouseleave on the curve

*   The customized event handler of mousemove on the curve

*   The customized event handler of mouseout on the curve

*   The customized event handler of mouseover on the curve

*   The customized event handler of mouseup on the curve



# SOURCE: https://recharts.github.io/en-US/api/Bar
---
Title: Recharts

Markdown Content:
*   The active bar is shown when a user enters a bar chart and this chart has tooltip. Options:

*   `false`: all bars are passive, nothing happens on mouse events;
*   `true`: active bar is rendered separately but the default props are the same as others: so mouse events do not change its appearance. className and zIndex are different though;
*   `object`: the props of active bar;
*   `function`: the render function of active bar;
*   `ReactElement`: the active bar element.

DEFAULT: `false`

FORMAT:

```

```

Examples:

*   Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `0`

*   Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `400`

*   The type of easing function.

DEFAULT: `"ease"`

*   Renders a background for each bar. Options:

*   `false`: no background;
*   `true`: renders default background;
*   `object`: the props of background rectangle;
*   `ReactElement`: a custom background element;
*   `function`: a render function of custom background.

DEFAULT: `false`

*   The width or height of each bar. If the barSize is not specified, the size of bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

Examples:

Examples:

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

Examples:

*   Hides the whole graphical element when true.

Hiding an element is different from removing it from the chart: Hidden graphical elements are still visible in Legend, and can be included in axis domain calculations, depending on`includeHidden` props of your XAxis/YAxis.

DEFAULT: `false`

*   The unique identifier of this component. Used as an HTML attribute `id`, and also to identify this element internally.

If undefined, Recharts will generate a unique ID automatically.

*   If set false, animation of bar will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

Examples:

*   Renders one label for each bar. Options:

*   `true`: renders default labels;
*   `false`: no labels are rendered;
*   `object`: the props of LabelList component;
*   `ReactElement`: a custom label element;
*   `function`: a render function of custom label.

DEFAULT: `false`

FORMAT:

```

```

*   The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"rect"`

*   The maximum width of bar in a horizontal chart, or maximum height in a vertical chart.

*   The minimal height of a bar in a horizontal chart, or the minimal width of a bar in a vertical chart.

By default, 0 values are not shown. To visualize a 0 (or close to zero) point, set the minimal point size to a pixel value like 3.

In stacked bar charts, minPointSize might not be respected for tightly packed values. So we strongly recommend not using this props in stacked BarChart.

You may provide a function to conditionally change this prop based on Bar value.

DEFAULT: `0`

*   The name of data. This option will be used in tooltip and legend to represent a bar. If no value was set to this option, the value of dataKey will be used alternatively.

*   The radius of corners.

If you provide a single number, it applies to all four corners. If you provide an array of four numbers, they apply to top-left, top-right, bottom-right, bottom-left corners respectively.

*   If set a ReactElement, the shape of bar can be customized. If set a function, the function will be called to render customized shape. By default, renders a rectangle.

Examples:

*   When two Bars have the same axisId and same stackId, then the two Bars are stacked in the chart.

Examples:

*   The unit of data. This option will be used in tooltip.

*   The id of XAxis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

*   The id of YAxis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

*   Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `300`

*   The customized event handler of animation end

*   The customized event handler of animation start

*   The customized event handler of click on the bars in this group

*   The customized event handler of mousedown on the bars in this group

*   The customized event handler of mouseenter on the bars in this group

*   The customized event handler of mouseleave on the bars in this group

*   The customized event handler of mousemove on the bars in this group

*   The customized event handler of mouseout on the bars in this group

*   The customized event handler of mouseover on the bars in this group

*   The customized event handler of mouseup on the bars in this group



# SOURCE: https://recharts.github.io/en-US/api/BarStack
---
Title: BarStack | Recharts

Markdown Content:
# BarStack | Recharts

Menu

*   Guide

*   Examples

### BarStack

Available since Recharts 3.6

#### Related Links

Copy to clipboard Edit Open in StackBlitz

import { BarChart,XAxis,YAxis,Tooltip,Bar,BarStack,TooltipIndex } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const RangedStackedBarChart= ({

isAnimationActive=true,

defaultIndex,

}: {

isAnimationActive?: boolean;

defaultIndex?: TooltipIndex;

}) => (

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Child Components

BarStack provides context for these components:

*   ``

#### Props

Examples:

Radius applies only once to all bars inside of this stack group, as if they were one huge bar. Meaning that if you have three bars stacked together, and you set radius to 10, only the outer corners of the entire stack will be rounded: the middle bars will have square corners.

Unless! The edge bars are smaller than the radius value, in which case the bars at the edge get a lot of radius and the middle one gets a little bit of radius.

You may want to combine this with setting individual Bar components' radius to their own values for best effect.`Bar.radius` prop will round corners of individual bars, while `BarStack.radius` will round corners of the entire stack.

If you provide a single number, it applies to all four corners. If you provide an array of four numbers, they apply to top-left, top-right, bottom-right, bottom-left corners respectively.

DEFAULT: `0`

Examples:

When two Bars have the same axisId and same stackId, then the two Bars are stacked in the chart. This prop sets the stack ID for all Bar components inside this BarStack component. If undefined, a unique id will be generated automatically.

When both BarStack and individual Bar components have stackId defined, the BarStack's stackId wins, and the individual Bar's stackId is ignored.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Line
---
Title: Line | Recharts

Markdown Content:
*   The active dot is rendered on the closest data point when user interacts with the chart. Options:

*   `false`: dots do not change on user activity; both active and inactive dots follow the `dot` prop (see below)
*   `true`: renders the active dot with default settings
*   `object`: the props of the active dot. This will be merged with the internal calculated props of the active dot
*   `ReactElement`: the custom active dot element
*   `function`: a render function of the custom active dot

DEFAULT: `true`

FORMAT:

```

```

Examples:

*   DEFAULT: `true`

*   Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `0`

*   Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `1500`

*   The type of easing function.

DEFAULT: `"ease"`

Examples:

*   Whether to connect the curve across null points.

DEFAULT: `false`

Examples:

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```
*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

Examples:

*   Renders a circle element at each data point. Options:

*   `false`: no dots are drawn;
*   `true`: renders the dots with default settings;
*   `object`: the props of the dot. This will be merged with the internal calculated props of each dot;
*   `ReactElement`: the custom dot element;
*   `function`: a render function of the custom dot.

DEFAULT: `true`

FORMAT:

```

```

Examples:

*   Hides the whole graphical element when true.

Hiding an element is different from removing it from the chart: Hidden graphical elements are still visible in Legend, and can be included in axis domain calculations, depending on `includeHidden` props of your XAxis/YAxis.

DEFAULT: `false`

*   Unique identifier of this component. Used as an HTML attribute `id`, and also to identify this element internally.

If undefined, Recharts will generate a unique ID automatically.

*   If set false, animation of line will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

Examples:

*   Renders one label for each data point. Options:

*   `true`: renders default labels;
*   `false`: no labels are rendered;
*   `object`: the props of LabelList component;
*   `ReactElement`: a custom label element;
*   `function`: a render function of custom label.

DEFAULT: `false`

FORMAT:

```

```

*   The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"line"`

*   The name of data. This option will be used in tooltip and legend to represent this graphical item. If no value was set to this option, the value of dataKey will be used alternatively.

*   If set a ReactElement, the shape of line can be customized. If set a function, the function will be called to render customized shape.

FORMAT:

```

```
*   The stroke color. If `"none"`, no line will be drawn.

DEFAULT: `"#3182bd"`

Examples:

*   The pattern of dashes and gaps used to paint the line.

FORMAT:

```
strokeDasharray="5 5"
strokeDasharray={10}

```
*   The width of the stroke

DEFAULT: `1`

Examples:

*   The interpolation type of curve. Allows custom interpolation function.

DEFAULT: `"linear"`

Examples:

*   [https://d3js.org/d3-shape/curve](https://d3js.org/d3-shape/curve)

*   The unit of data. This option will be used in tooltip.

*   The id of XAxis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

*   The id of YAxis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

*   Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `400`

*   The customized event handler of animation end

*   The customized event handler of animation start

*   The customized event handler of click on the curve

*   The customized event handler of mousedown on the curve

*   The customized event handler of mouseenter on the curve

*   The customized event handler of mouseleave on the curve

*   The customized event handler of mousemove on the curve

*   The customized event handler of mouseout on the curve

*   The customized event handler of mouseover on the curve

*   The customized event handler of mouseup on the curve



# SOURCE: https://recharts.github.io/en-US/api/Scatter
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Scatter

#### Related Links

#### Parent Components

Scatter consumes context provided by these components:

*   ``

#### Child Components

Scatter provides context for these components:

*   ``

#### Props

This component is rendered when this graphical item is activated (could be by mouse hover, touch, keyboard, programmatically).

FORMAT:

Examples:

Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `0`

Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `400`

The type of easing function.

DEFAULT: `"linear"`

Examples:

The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

Examples:

The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

Examples:

Hides the whole graphical element when true.

Hiding an element is different from removing it from the chart: Hidden graphical elements are still visible in Legend, and can be included in axis domain calculations, depending on`includeHidden` props of your XAxis/YAxis.

DEFAULT: `false`

Unique identifier of this component. Used as an HTML attribute `id`, and also to identify this element internally.

If undefined, Recharts will generate a unique ID automatically.

If set false, animation of Scatter points will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

Examples:

Renders one label for each data point. Options:

*   `true`: renders default labels;
*   `false`: no labels are rendered;
*   `object`: the props of LabelList component;
*   `ReactElement`: a custom label element;
*   `function`: a render function of custom label.

DEFAULT: `false`

The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"circle"`

FORMAT:

Renders line connecting individual points. Options:

*   `false`: no line is drawn.
*   `true`: a default line is drawn.
*   `ReactElement`: the option is the custom line element.
*   `function`: the function will be called to render customized line.
*   `object`: the option is the props of Curve element.

Also see the `lineType` prop which controls how is this line calculated.

DEFAULT: `false`

FORMAT:

```

```

Examples:

Determines the shape of joint line. Same as `type` prop on Curve, Line and Area components.

Has no effect if `line` prop is not set or is false or if `lineType` is 'fitting'.

DEFAULT: `"linear"`

Examples:

Determines calculation method of the line if the `line` prop is set. Options:

*   `'joint'`: line will be generated by connecting all the points.
*   `'fitting'`: line will be generated by fitting algorithm (linear regression).

Has no effect if `line` prop is not set or is false.

DEFAULT: `"joint"`

FORMAT:

Examples:

The name of data. This option will be used in tooltip and legend to represent this graphical item. If no value was set to this option, the value of dataKey will be used alternatively.

Examples:

Determines the shape of individual data points.

*   If set a ReactElement, the shape of point can be customized.
*   If set a function, the function will be called to render customized shape.

DEFAULT: `"circle"`

FORMAT:

```

```

Examples:

The id of XAxis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

The id of YAxis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

Examples:

The id of ZAxis which is corresponding to the data. Required when there are multiple ZAxes.

ZAxis does not render directly, has no ticks and no tick line. It is used to control the size of each scatter point.

DEFAULT: `0`

Examples:

Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `600`

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/XAxis
---
Title: Recharts

Markdown Content:
*   When domain of the axis is specified and the type of the axis is 'number', if allowDataOverflow is set to be false, the domain will be adjusted when the minimum value of data is smaller than domain[0] or the maximum value of data is greater than domain[1] so that the axis displays all data values. If set to true, graphic elements (line, area, bars) will be clipped to conform to the specified domain.

DEFAULT: `false`

*   Allow the ticks of axis to be decimals or not.

DEFAULT: `true`

*   Allow the axis has duplicated categories or not when the type of axis is "category".

DEFAULT: `true`

*   Tick text rotation angle in degrees. Positive values rotate clockwise, negative values rotate counterclockwise.

DEFAULT: `0`

*   Determines how the axis line is drawn. Options:

*   `true`: the axis line is drawn with default props;
*   `false`: the axis line is not visible;
*   `object`: passed as props to SVG `` element representing the axis line.

DEFAULT: `true`

*   The HTML element's class name

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value of this Axis from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of this Axis.

If undefined, it will reuse the dataKey of graphical items.

Examples:

*   Specify the domain of axis when the axis is a number axis.

If undefined, then the domain is calculated based on the data and dataKeys.

The length of domain should be 2, and we will validate the values in domain.

Each element in the array can be a number, 'auto', 'dataMin', 'dataMax', a string like 'dataMin - 20', 'dataMax + 100', or a function that accepts a single argument and returns a number.

If any element of domain is set to be 'auto', comprehensible scale ticks will be calculated, and the final domain of axis is generated by the ticks. If a function, receives '[dataMin, dataMax]', and must return a computed domain as '[min, max]'.

FORMAT:

```

(0 - Math.abs(dataMin)), dataMax => (dataMax * 2)]} />
{ const absMax = Math.max(Math.abs(dataMin), Math.abs(dataMax)); return [-absMax, absMax]; }} />

```

Examples:

*   Specifies the font size of tick text. If this prop is not specified, Recharts will read the default tick size from the DOM.

Font size is used to calculate the width of the ticks, which in turn is used to determine how many ticks are rendered without overlapping.

*   Height of the axis in pixels.

DEFAULT: `30`

*   If set true, the axis do not display in the chart.

DEFAULT: `false`

*   Ensures that all datapoints within a chart contribute to its domain calculation, even when they are hidden

DEFAULT: `false`

*   If set 0, all the ticks will be shown. If set preserveStart", "preserveEnd" or "preserveStartEnd", the ticks which is to be shown or hidden will be calculated automatically.

DEFAULT: `"preserveEnd"`

Examples:

*   Defines a single label for the whole axis. This prop renders one label in the center of the axis line. Useful for labeling the axis as a whole, like "Time (in seconds)" or "Distance (in meters)".

This is not controlling tick labels. If you want to customize tick labels, please see`tickFormatter` or `tick` props.

*   `false`: no label is rendered
*   `string` | `number`: the content of the label
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

*   Specifies the letter spacing of ticks. This is used in conjunction with fontSize to calculate the width of the ticks. If this prop is not specified, Recharts will read the default letter spacing from the DOM.

Letter spacing is used to calculate the width of the ticks, which in turn is used to determine how many ticks are rendered without overlapping.

*   The minimum gap between two adjacent tick labels

DEFAULT: `5`

*   If set true, flips ticks around the axis line, displaying the labels inside the chart instead of outside.

DEFAULT: `false`

*   The name of data. This option will be used in tooltip. If no value was set to this option, the value of dataKey will be used alternatively.

Examples:

DEFAULT: `"auto"`

Examples:

*   The orientation of axis

DEFAULT: `"bottom"`

*   Axis padding is the distance between the edge of plot area and the first/last tick.

DEFAULT: `{"left":0,"right":0}`

*   **Deprecated:**

Recharts computes the range automatically based on chart width or height Recharts ignores this prop since 3.0
*   If set to true, the ticks of this axis are reversed.

DEFAULT: `false`

*   Scale function determines how data values are mapped to visual values. In other words, decided the mapping between data domain and coordinate range.

If undefined, or 'auto', the scale function is created internally according to the type of axis and data.

You can define a custom scale, either as a string shortcut to a d3 scale, or as a complete scale definition object.

DEFAULT: `"auto"`

FORMAT:

```

import { scaleLog } from 'd3-scale';
const scale = scaleLog().base(Math.E);

```

Examples:

*   Defines how the individual label text is rendered. This controls the settings for individual ticks; on a typical axis, there are multiple ticks, depending on your data.

If you want to customize the overall axis label, use the `label` prop instead.

Options:

*   `false`: Do not render any tick labels.
*   `true`: Render tick labels with default settings.
*   `object`: An object of props to be merged into the internally calculated tick props.
*   `ReactElement`: A custom React element to be used as the tick label.
*   `function`: A function that returns a React element for custom rendering of tick labels.

DEFAULT: `true`

*   The count of axis ticks. Not used if 'type' is 'category'.

DEFAULT: `5`

*   The formatter function of tick.

Examples:

*   If false set, tick lines will not be drawn. If true set, tick lines will be drawn which have the props calculated internally. If object set, tick lines will be drawn which have the props merged by the internal calculated props and the option.

DEFAULT: `true`

*   The margin between tick line and tick.

*   Ticks can be any type when the axis is the type of category Ticks must be numbers when the axis is the type of number

*   The length of tick line.

DEFAULT: `6`

*   The type of axis.

`category`: Treats data as distinct values. Each value is in the same distance from its neighbors, regardless of their actual numeric difference.

`number`: Treats data as continuous range. Values that are numerically closer are placed closer together on the axis.

`auto`: the type is inferred based on the chart layout.

DEFAULT: `"category"`

Examples:

*   The unit of data. This option will be used in tooltip.

Examples:

*   Unique ID that represents this XAxis. Required when there are multiple XAxes.

DEFAULT: `0`



# SOURCE: https://recharts.github.io/en-US/api/useXAxisDomain
---
Title: useXAxisDomain | Recharts

Published Time: Thu, 14 May 2026 13:33:01 GMT

Markdown Content:
# useXAxisDomain | Recharts

Menu

*   Guide

*   Examples

### useXAxisDomain

Returns the calculated domain of an X-axis.

The domain can be numerical: `[min, max]`, or categorical: `['a', 'b', 'c']`.

The type of the domain is defined by the `type` prop of the XAxis.

The values of the domain are calculated based on the data and the `dataKey` of the axis.

If the chart has a Brush, the domain will be filtered to the brushed indexes if the hook is used outside a Brush context, and the full domain will be returned if the hook is used inside a Brush context.

Available since Recharts 3.2

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

Collapse
```
["Page A",
"Page B",
"Page C",
"Page D",
"Page E",
"Page F",
"Page G"]
```

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`CategoricalDomain | NumberDomain | undefined`

The domain of the X-axis, or `undefined` if it cannot be calculated or if used outside a chart context.

#### Props

The `xAxisId` of the X-axis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useXAxisTicks
---
Title: useXAxisTicks | Recharts

Markdown Content:
# useXAxisTicks | Recharts

Menu

*   Guide

*   Examples

### useXAxisTicks

This hook is useful for accessing the calculated ticks of an XAxis. The ticks are the same as the ones rendered by the XAxis component.

Available since Recharts 3.8

Copy to clipboard

/**

* This Crosshair component shows how to convert pixel coordinates to data values.

Inspect Hook:

Expand`Array(6)`

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`Array | undefined`

An array of ticks, or `undefined` if the axis doesn't exist or hasn't been calculated yet.

#### Props

The `xAxisId` of the XAxis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/YAxis
---
Title: YAxis | Recharts

Markdown Content:
*   When domain of the axis is specified and the type of the axis is 'number', if allowDataOverflow is set to be false, the domain will be adjusted when the minimum value of data is smaller than domain[0] or the maximum value of data is greater than domain[1] so that the axis displays all data values. If set to true, graphic elements (line, area, bars) will be clipped to conform to the specified domain.

DEFAULT: `false`

*   Allow the ticks of axis to be decimals or not.

DEFAULT: `true`

*   Allow the axis has duplicated categories or not when the type of axis is "category".

DEFAULT: `true`

*   Tick text rotation angle in degrees. Positive values rotate clockwise, negative values rotate counterclockwise.

DEFAULT: `0`

*   Determines how the axis line is drawn. Options:

*   `true`: the axis line is drawn with default props;
*   `false`: the axis line is not visible;
*   `object`: passed as props to SVG `` element representing the axis line.

DEFAULT: `true`

FORMAT:

```

```

*   The HTML element's class name

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value of this Axis from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of this Axis.

If undefined, it will reuse the dataKey of graphical items.

Examples:

*   Specify the domain of axis when the axis is a number axis.

If undefined, then the domain is calculated based on the data and dataKeys.

The length of domain should be 2, and we will validate the values in domain.

Each element in the array can be a number, 'auto', 'dataMin', 'dataMax', a string like 'dataMin - 20', 'dataMax + 100', or a function that accepts a single argument and returns a number.

If any element of domain is set to be 'auto', comprehensible scale ticks will be calculated, and the final domain of axis is generated by the ticks. If a function, receives '[dataMin, dataMax]', and must return a computed domain as '[min, max]'.

FORMAT:

```

(0 - Math.abs(dataMin)), dataMax => (dataMax * 2)]} />
{ const absMax = Math.max(Math.abs(dataMin), Math.abs(dataMax)); return [-absMax, absMax]; }} />

```

Examples:

*   Specifies the font size of tick text. If this prop is not specified, Recharts will read the default tick size from the DOM.

Font size is used to calculate the width of the ticks, which in turn is used to determine how many ticks are rendered without overlapping.

*   If set true, the axis do not display in the chart.

DEFAULT: `false`

*   Ensures that all datapoints within a chart contribute to its domain calculation, even when they are hidden

DEFAULT: `false`

*   If set 0, all the ticks will be shown. If set "preserveStart", "preserveEnd" or "preserveStartEnd", the ticks which is to be shown or hidden will be calculated automatically.

DEFAULT: `"preserveEnd"`

*   Defines a single label for the whole axis. This prop renders one label in the center of the axis line. Useful for labeling the axis as a whole, like "Time (in seconds)" or "Distance (in meters)".

This is not controlling tick labels. If you want to customize tick labels, please see `tickFormatter` or `tick` props.

*   `false`: no label is rendered
*   `string` | `number`: the content of the label
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

Examples:

*   Specifies the letter spacing of ticks. This is used in conjunction with fontSize to calculate the width of the ticks. If this prop is not specified, Recharts will read the default letter spacing from the DOM.

Letter spacing is used to calculate the width of the ticks, which in turn is used to determine how many ticks are rendered without overlapping.

*   The minimum gap between two adjacent tick labels

DEFAULT: `5`

*   If set true, flips ticks around the axis line, displaying the labels inside the chart instead of outside.

DEFAULT: `false`

*   The name of data. This option will be used in tooltip. If no value was set to this option, the value of dataKey will be used alternatively.

Examples:

DEFAULT: `"auto"`

Examples:

*   The orientation of axis.

DEFAULT: `"left"`

Examples:

*   Axis padding is the distance between the edge of plot area and the first/last tick.

DEFAULT: `{"top":0,"bottom":0}`

*   **Deprecated:** Recharts computes the range automatically based on chart width or height Recharts ignores this prop since 3.0

*   If set to true, the ticks of this axis are reversed.

DEFAULT: `false`

*   Scale function determines how data values are mapped to visual values. In other words, decided the mapping between data domain and coordinate range.

If undefined, or 'auto', the scale function is created internally according to the type of axis and data.

You can define a custom scale, either as a string shortcut to a d3 scale, or as a complete scale definition object.

DEFAULT: `"auto"`

FORMAT:

```

import { scaleLog } from 'd3-scale';
const scale = scaleLog().base(Math.E);

```
*   Defines how the individual label text is rendered. This controls the settings for individual ticks; on a typical axis, there are multiple ticks, depending on your data.

If you want to customize the overall axis label, use the `label` prop instead.

Options:

*   `false`: Do not render any tick labels.
*   `true`: Render tick labels with default settings.
*   `object`: An object of props to be merged into the internally calculated tick props.
*   `ReactElement`: A custom React element to be used as the tick label.
*   `function`: A function that returns a React element for custom rendering of tick labels.

DEFAULT: `true`

*   The count of axis ticks. Not used if 'type' is 'category'.

DEFAULT: `5`

*   The formatter function of tick.

*   If false set, tick lines will not be drawn. If true set, tick lines will be drawn which have the props calculated internally. If object set, tick lines will be drawn which have the props merged by the internal calculated props and the option.

DEFAULT: `true`

*   The margin between tick line and tick.

*   Ticks can be any type when the axis is the type of category Ticks must be numbers when the axis is the type of number

*   The length of tick line.

DEFAULT: `6`

*   The type of axis.

`category`: Treats data as distinct values. Each value is in the same distance from its neighbors, regardless of their actual numeric difference.

`number`: Treats data as continuous range. Values that are numerically closer are placed closer together on the axis.

`auto`: the type is inferred based on the chart layout.

DEFAULT: `"number"`

Examples:

*   The unit of data. This option will be used in tooltip.

Examples:

*   Width of the axis in pixels.`auto` will attempt to resize the axis based on its content.

DEFAULT: `60`

Examples:

*   Unique ID that represents this YAxis. Required when there are multiple YAxes.

DEFAULT: `0`



# SOURCE: https://recharts.github.io/en-US/api/useYAxisDomain
---
Title: useYAxisDomain | Recharts

Markdown Content:
# useYAxisDomain | Recharts

Menu

*   Guide

*   Examples

### useYAxisDomain

Returns the calculated domain of a Y-axis.

The domain can be numerical: `[min, max]`, or categorical: `['a', 'b', 'c']`.

The type of the domain is defined by the `type` prop of the YAxis.

The values of the domain are calculated based on the data and the `dataKey` of the axis.

Does not interact with Brushes, as Y-axes do not support brushing.

Available since Recharts 3.2

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

Collapse
```
[0,
9800]
```

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`CategoricalDomain | NumberDomain | undefined`

The domain of the Y-axis, or `undefined` if it cannot be calculated or if used outside a chart context.

#### Props

The `yAxisId` of the Y-axis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useYAxisTicks
---
Title: useYAxisTicks | Recharts

Markdown Content:
# useYAxisTicks | Recharts

Menu

*   Guide

*   Examples

### useYAxisTicks

This hook is useful for accessing the calculated ticks of a YAxis. The ticks are the same as the ones rendered by the YAxis component.

Available since Recharts 3.8

Copy to clipboard

/**

* This Crosshair component shows how to convert pixel coordinates to data values.

Inspect Hook:

Expand`Array(5)`

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`Array | undefined`

An array of ticks, or `undefined` if the axis doesn't exist or hasn't been calculated yet.

#### Props

The `yAxisId` of the YAxis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/ZAxis
---
Title: Recharts

Markdown Content:
### ZAxis

Virtual axis, does not render anything itself. Has no ticks, grid lines, or labels. Useful for dynamically setting Scatter point size, based on data.

#### Related Links

#### Props

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value of this Axis from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of this Axis.

If undefined, it will reuse the dataKey of graphical items.

Examples:

*   Specify the domain of axis when the axis is a number axis.

If undefined, then the domain is calculated based on the data and dataKeys.

The length of domain should be 2, and we will validate the values in domain.

Each element in the array can be a number, 'auto', 'dataMin', 'dataMax', a string like 'dataMin - 20', 'dataMax + 100', or a function that accepts a single argument and returns a number.

If any element of domain is set to be 'auto', comprehensible scale ticks will be calculated, and the final domain of axis is generated by the ticks. If a function, receives '[dataMin, dataMax]', and must return a computed domain as '[min, max]'.

FORMAT:

```

(0 - Math.abs(dataMin)), dataMax => (dataMax * 2)]} />
{ const absMax = Math.max(Math.abs(dataMin), Math.abs(dataMax)); return [-absMax, absMax]; }} />

```
*   The name of data. This option will be used in tooltip. If no value was set to this option, the value of dataKey will be used alternatively.

*   The range of axis. Unlike other axes, the range of z-axis is not informed by chart dimensions.

DEFAULT: `[64,64]`

Examples:

*   Scale function determines how data values are mapped to visual values. In other words, decided the mapping between data domain and coordinate range.

If undefined, or 'auto', the scale function is created internally according to the type of axis and data.

You can define a custom scale, either as a string shortcut to a d3 scale, or as a complete scale definition object.

DEFAULT: `"auto"`

FORMAT:

```

import { scaleLog } from 'd3-scale';
const scale = scaleLog().base(Math.E);

```
*   The type of axis.

`category`: Treats data as distinct values. Each value is in the same distance from its neighbors, regardless of their actual numeric difference.

`number`: Treats data as continuous range. Values that are numerically closer are placed closer together on the axis.

DEFAULT: `"number"`

Examples:

*   The unit of data. This option will be used in tooltip.

*   The unique id of z-axis.

DEFAULT: `0`



# SOURCE: https://recharts.github.io/en-US/api/Brush
---
Title: Recharts

Markdown Content:
### Brush

Renders a scrollbar that allows the user to zoom and pan in the chart along its XAxis. It also allows you to render a small overview of the chart inside the brush that is always visible and shows the full data set so that the user can see where they are zoomed in.

If a chart is synchronized with other charts using the `syncId` prop on the chart, the brush will also synchronize the zooming and panning between all synchronized charts.

#### Props

*   DEFAULT: `false`

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

*   The default end index of brush. If the option is not set, the end index will be calculated by the length of data.

*   Number of data points to skip between chart refreshes.

DEFAULT: `1`

*   Height of the brush in pixels.

DEFAULT: `40`

*   DEFAULT: `1000`

*   DEFAULT: `{"top":1,"right":1,"bottom":1,"left":1}`

*   The default start index of brush. If the option is not set, the start index will be 0.

*   The formatter function of ticks.

*   The width of each traveller.

DEFAULT: `5`

*   Width of the brush in pixels. If undefined, defaults to the chart width.

*   The x-coordinate of brush. If left undefined, it will be computed from the chart's offset and margins.

*   The y-coordinate of brush. If left undefined, it will be computed from the chart's offset and margins.

*   The handler of changing the active scope of brush.



# SOURCE: https://recharts.github.io/en-US/api/CartesianAxis
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### CartesianAxis

**Deprecated:**This component is not meant to be used directly in app code. Use XAxis or YAxis instead. Starting from Recharts v4.0 we will make this component internal only.

#### Props

Angle in which ticks will be rendered.

Padding information passed to custom tick components

CartesianAxis reads scale internally and this prop is ignored since 3.0

Careful - this is the same name as XAxis + YAxis `ticks` but completely different object!

Additional props to spread to each tick Text element. Optional, the CartesianAxis component will provide its own defaults calculated from other props.

Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `"0"`

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/CartesianGrid
---
Title: Recharts

Markdown Content:
### CartesianGrid

Renders background grid with lines and fill colors in a Cartesian chart.

#### Related Links

#### Props

*   The background color used to fill the space between grid lines

DEFAULT: `"none"`

FORMAT:

```

```
*   The opacity of the background used to fill the space between grid lines

FORMAT:

*   The height of grid. If undefined, covers the full height of the chart plot area.

*   If set false, no horizontal grid lines will be drawn.

DEFAULT: `true`

*   A function that generates the y-coordinates of all horizontal lines.

*   Defines background color of stripes.

The values from this array will be passed in as the `fill` property in a `rect` SVG element. For possible values see:[https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/fill#rect](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/fill#rect)

In case there are more stripes than colors, the colors will start from beginning. So for example: horizontalFill['yellow', 'black'] produces a pattern of yellow|black|yellow|black

If this is undefined, or an empty array, then there is no background fill. Note: Grid lines will be rendered above these background stripes.

DEFAULT: `[]`

*   Array of coordinates in pixels where to draw horizontal grid lines. Has priority over syncWithTicks and horizontalValues.

DEFAULT: `[]`

*   Array of values, where horizontal lines will be drawn. Numbers or strings, in dependence on axis type. Has priority over syncWithTicks but not over horizontalPoints.

*   The pattern of dashes and gaps used to paint the lines of the grid

FORMAT:

```

```

Examples:

*   [stroke-dasharray on MDN](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-dasharray)

*   If true, only the lines that correspond to the axes ticks values will be drawn. If false, extra lines could be added for each axis (at min and max coordinates), if there will not such ticks. horizontalPoints, verticalPoints, horizontalValues, verticalValues have priority over syncWithTicks.

DEFAULT: `false`

*   If set false, no vertical grid lines will be drawn.

DEFAULT: `true`

*   A function that generates the x-coordinates of all vertical lines.

*   Defines background color of stripes.

The values from this array will be passed in as the `fill` property in a `rect` SVG element. For possible values see:[https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/fill#rect](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/fill#rect)

In case there are more stripes than colors, the colors will start from beginning. So for example: verticalFill['yellow', 'black'] produces a pattern of yellow|black|yellow|black

If this is undefined, or an empty array, then there is no background fill. Note: Grid lines will be rendered above these background stripes.

DEFAULT: `[]`

*   Array of coordinates in pixels where to draw vertical grid lines. Has priority over syncWithTicks and verticalValues.

DEFAULT: `[]`

*   Array of values, where vertical lines will be drawn. Numbers or strings, in dependence on axis type. Has priority over syncWithTicks but not over verticalPoints.

*   The width of grid. If undefined, covers the full width of the chart plot area.

*   The x-coordinate of grid. If left undefined, it will be computed from the chart's offset and margins.

*   The id of XAxis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

*   The y-coordinate of grid. If left undefined, it will be computed from the chart's offset and margins.

*   The id of YAxis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

*   DEFAULT: `-100`



# SOURCE: https://recharts.github.io/en-US/api/ReferenceLine
---
Title: ReferenceLine | Recharts

Markdown Content:
# ReferenceLine | Recharts

Menu

*   Guide

*   Examples

### ReferenceLine

Draws a line on the chart connecting two points.

This component, unlike [line](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/line), is aware of the cartesian coordinate system, so you specify the dimensions by using data coordinates instead of pixels.

ReferenceLine will calculate the pixels based on the provided data coordinates.

If you prefer to render using pixels rather than data coordinates, consider using the [line SVG element](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/line) instead.

#### Related Links

Copy to clipboard Edit Open in StackBlitz

import { AreaChart,ReferenceLine,Area,XAxis,YAxis,CartesianGrid,Tooltip } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const ReferenceLineExample= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => (

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Parent Components

ReferenceLine consumes context provided by these components:

*   ``

#### Child Components

ReferenceLine provides context for these components:

*   ``

#### Props

Defines how to draw this component if it falls partly outside the canvas:

*   `discard`: the whole component will not be drawn at all
*   `hidden`: the component will be clipped to the chart plot area
*   `visible`: the component will be drawn completely
*   `extendDomain`: the domain of the overflown axis will be extended such that the whole component fits into the plot area

DEFAULT: `"discard"`

Renders a single label.

*   `false`: no labels are rendered
*   `string` | `number`: the content of the label
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

Examples:

The position of the reference line when the axis has bandwidth (e.g., a band scale). This determines where within the band the line is drawn.

DEFAULT: `"middle"`

Tuple of coordinates. If defined, renders a diagonal line segment.

The width of the stroke

DEFAULT: `1`

If defined, renders a vertical line on this position.

This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceLine will internally calculate the correct pixel position.

FORMAT:

The id of x-axis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

If defined, renders a horizontal line on this position.

This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceLine will internally calculate the correct pixel position.

FORMAT:

Examples:

The id of y-axis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `400`

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`

2500



# SOURCE: https://recharts.github.io/en-US/api/ReferenceDot
---
Title: ReferenceDot | Recharts

Markdown Content:

Defines how to draw this component if it falls partly outside the canvas:

*   `discard`: the whole component will not be drawn at all
*   `hidden`: the component will be clipped to the chart plot area
*   `visible`: the component will be drawn completely
*   `extendDomain`: the domain of the overflown axis will be extended such that the whole component fits into the plot area

DEFAULT: `"discard"`

Renders a single label.

*   `false`: no labels are rendered
*   `string` | `number`: the content of the label
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

The radius of dot.

DEFAULT: `10`

If set a ReactElement, the shape of dot can be customized. If set a function, the function will be called to render customized shape.

The x-coordinate of the center of the dot.

This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceDot will internally calculate the correct pixel position.

FORMAT:

The id of x-axis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

The y-coordinate of the center of the dot.

This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceDot will internally calculate the correct pixel position.

FORMAT:

The id of y-axis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `600`

The customized event handler of click in this chart.

The customized event handler of mousedown in this chart.

The customized event handler of mouseenter in this chart.

The customized event handler of mouseleave in this chart.

The customized event handler of mousemove in this chart.

The customized event handler of mouseout in this chart.

The customized event handler of mouseover in this chart.

The customized event handler of mouseup in this chart.



# SOURCE: https://recharts.github.io/en-US/api/ReferenceArea
---
Title: ReferenceArea | Recharts

Markdown Content:
### ReferenceArea

Draws a rectangular area on the chart to highlight a specific range.

ReferenceArea will calculate the pixels based on the provided data coordinates.

*   A school
*   B school

#### Child Components

ReferenceArea provides context for these components:

*   ``

#### Props

*   Defines how to draw this component if it falls partly outside the canvas:

*   `discard`: the whole component will not be drawn at all
*   `hidden`: the component will be clipped to the chart plot area
*   `visible`: the component will be drawn completely
*   `extendDomain`: the domain of the overflown axis will be extended such that the whole component fits into the plot area

DEFAULT: `"discard"`

*   Renders a single label.

*   `false`: no labels are rendered
*   `string` | `number`: the content of the label
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

*   The radius of corners.

If you provide a single number, it applies to all four corners. If you provide an array of four numbers, they apply to top-left, top-right, bottom-right, bottom-left corners respectively.

DEFAULT: `0`

*   If set a ReactElement, the shape of the reference area can be customized. If set a function, the function will be called to render customized shape.

*   Starting X-coordinate of the area. This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceArea will internally calculate the correct pixel position.

If undefined then the area will extend to the left edge of the chart plot area.

FORMAT:

```

```
*   Ending X-coordinate of the area. This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceArea will internally calculate the correct pixel position.

If undefined then the area will extend to the right edge of the chart plot area.

FORMAT:

```

```
*   The id of XAxis which is corresponding to the data. Required when there are multiple XAxes.

DEFAULT: `0`

*   Starting Y-coordinate of the area. This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceArea will internally calculate the correct pixel position.

If undefined then the area will extend to the top edge of the chart plot area.

FORMAT:

```

```
*   Ending Y-coordinate of the area. This value is using your chart's domain, so you will provide a data value instead of a pixel value. ReferenceArea will internally calculate the correct pixel position.

If undefined then the area will extend to the bottom edge of the chart plot area.

FORMAT:

```

```
*   The id of YAxis which is corresponding to the data. Required when there are multiple YAxes.

DEFAULT: `0`

*   Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `100`

*   The customized event handler of click on the rectangle

*   The customized event handler of mousedown on the rectangle

*   The customized event handler of mouseenter on the rectangle

*   The customized event handler of mouseleave on the rectangle

*   The customized event handler of mousemove on the rectangle

*   The customized event handler of mouseout on the rectangle

*   The customized event handler of mouseover on the rectangle

*   The customized event handler of mouseup on the rectangle



# SOURCE: https://recharts.github.io/en-US/api/ErrorBar
---
Title: ErrorBar | Recharts

Markdown Content:
### ErrorBar

ErrorBar renders whiskers to represent error margins on a chart.

It must be a child of a graphical element.

ErrorBar expects data in one of the following forms:

*   Symmetric error bars: a single error value representing both lower and upper bounds.
*   Asymmetric error bars: an array of two values representing lower and upper bounds separately. First value is the lower bound, second value is the upper bound.

The values provided are relative to the main data value. For example, if the main data value is 10 and the error value is 2, the error bar will extend from 8 to 12 for symmetric error bars.

In other words, what ErrorBar will render is:

*   For symmetric error bars: [value - errorVal, value + errorVal]
*   For asymmetric error bars: [value - errorVal[0], value + errorVal[1]]

In stacked or ranged Bar charts, ErrorBar will use the higher data value as the reference point for calculating the error bar positions.

*   A school

import { ScatterChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Scatter,ErrorBar } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

// #region Sample data…// #endregion

const ErrorBarExample= ({ isAnimationActive=true }) => (

<ErrorBar

dataKey="errorX"

width={0}

strokeWidth={1}

#### Props

Decides how to extract the value of this ErrorBar from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of this ErrorBar.

The error values can be a single value for symmetric error bars; or an array of a lower and upper error value for asymmetric error bars.

DEFAULT: `0`

DEFAULT: `400`

DEFAULT: `"ease-in-out"`

Direction of the error bar. Usually determined by chart layout, except in Scatter chart. In Scatter chart, "x" means horizontal error bars, "y" means vertical error bars.

DEFAULT: `true`

The stroke color. If "none", no line will be drawn.

DEFAULT: `"black"`

The width of the stroke

DEFAULT: `1.5`

Width of the error bar ends (the serifs) in pixels. This is not the total width of the error bar, but just the width of the little lines at the ends.

The total width of the error bar is determined by the data value plus/minus the error value.

DEFAULT: `5`

DEFAULT: `400`



# SOURCE: https://recharts.github.io/en-US/api/Funnel
---
Title: Funnel | Recharts

Markdown Content:
# Funnel | Recharts

Menu

*   Guide

*   Examples

### Funnel

Copy to clipboard Edit Open in StackBlitz

import { FunnelChart,Funnel,LabelList,Trapezoid,Label,FunnelTrapezoidItem } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

const FunnelExample= ({ isAnimationActive=true }: { isAnimationActive?: boolean }) => {

return (

export default FunnelExample;

#### Props

The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

This component is rendered when this graphical item is activated (could be by mouse hover, touch, keyboard, programmatically).

Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `400`

Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `1500`

The type of easing function.

DEFAULT: `"ease"`

The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

Hides the whole graphical element when true.

Hiding an element is different from removing it from the chart: Hidden graphical elements are still visible in Legend, and can be included in axis domain calculations, depending on `includeHidden` props of your XAxis/YAxis.

DEFAULT: `false`

Unique identifier of this component. Used as an HTML attribute `id`, and also to identify this element internally.

If undefined, Recharts will generate a unique ID automatically.

If set false, animation of funnel will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

DEFAULT: `"triangle"`

The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"rect"`

Name represents each sector in the tooltip. This allows you to extract the name from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the name.

DEFAULT: `"name"`

DEFAULT: `false`

If set a ReactElement, the shape of funnel can be customized. If set a function, the function will be called to render customized shape.

The customized event handler of animation end

The customized event handler of animation start

The customized event handler of click on the area in this group

The customized event handler of mousedown on the area in this group

The customized event handler of mouseenter on the area in this group

The customized event handler of mouseleave on the area in this group

The customized event handler of mousemove on the area in this group

The customized event handler of mouseout on the area in this group

The customized event handler of mouseover on the area in this group

The customized event handler of mouseup on the area in this group

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`

Order



# SOURCE: https://recharts.github.io/en-US/api/useCartesianScale
---
Title: Recharts

Markdown Content:
### useCartesianScale

Converts a data point (in data coordinates) to pixel coordinates.

This hook is useful for positioning annotations, custom shapes, or other elements at specific data points on the chart. It uses the axis scales to convert data values to their corresponding pixel positions within the chart area.

Available since Recharts 3.8

#### Return value

`Coordinate | undefined`

The pixel x,y coordinates, or `undefined` if conversion is not possible.

#### Props

*   The data point with x and y values in data coordinates.

*   The `xAxisId` of the X-axis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`

*   The `yAxisId` of the Y-axis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`



# SOURCE: https://recharts.github.io/en-US/api/useCartesianChartLayout
---
Title: useCartesianChartLayout | Recharts

Markdown Content:
# useCartesianChartLayout | Recharts

Menu

*   Guide

*   Examples

### useCartesianChartLayout

Returns the chart layout only for Cartesian charts.

Returns `horizontal` or `vertical` for Cartesian charts. Returns `undefined` for non-Cartesian charts or outside chart context.

Available since Recharts 3.9

*   pv
*   uv

Copy to clipboard

import { LineChart,XAxis,YAxis,CartesianGrid,Tooltip,Legend,Line } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 700

useChartHeight: 433

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`"horizontal" | "vertical" | undefined`

The Cartesian chart layout, or `undefined`.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useXAxisScale
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### useXAxisScale

This is useful for positioning annotations, custom shapes, or other elements at specific data points on the chart.

Available since Recharts 3.8

#### Return value

`ScaleFunction | undefined`

A scale function that maps data values to pixel coordinates, or `undefined`.

#### Props

The `xAxisId` of the XAxis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useYAxisScale
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### useYAxisScale

This is useful for positioning annotations, custom shapes, or other elements at specific data points on the chart.

Available since Recharts 3.8

#### Related Links

#### Return value

`ScaleFunction | undefined`

A scale function that maps data values to pixel coordinates, or `undefined`.

#### Props

The `yAxisId` of the YAxis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/useXAxisInverseScale
---
Title: Recharts

Markdown Content:
### useXAxisInverseScale

This is useful for implementing interactions like click-to-add-annotation, drag interactions, or tooltips that need to determine what data point corresponds to a mouse position.

Available since Recharts 3.8

#### Return value

`InverseScaleFunction | undefined`

An inverse scale function that maps pixel coordinates to data values, or `undefined`.

#### Props

*   The `xAxisId` of the XAxis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`



# SOURCE: https://recharts.github.io/en-US/api/useYAxisInverseScale
---
Title: Recharts

Markdown Content:
### useYAxisInverseScale

This is useful for implementing interactions like click-to-add-annotation, drag interactions, or tooltips that need to determine what data point corresponds to a mouse position.

Available since Recharts 3.8

#### Return value

`InverseScaleFunction | undefined`

An inverse scale function that maps pixel coordinates to data values, or `undefined`.

#### Props

*   The `yAxisId` of the YAxis. Defaults to `0` if not provided.

DEFAULT: `"defaultAxisId"`



# SOURCE: https://recharts.github.io/en-US/api/useXAxisInverseDataSnapScale
---
Title: useXAxisInverseDataSnapScale | Recharts

Markdown Content:
// #region imports and mock data…// #endregion

/**

* This Crosshair component shows how to convert pixel coordinates to data values.

* In effect it still follows the mouse pointer, but instead of showing pixel coordinates,

* it shows the closest data values on both axes.

* It "snaps" to the closest data points using useXAxisInverseDataSnapScale and useYAxisInverseDataSnapScale hooks.

const DomainCrosshair= ({ pointer }: { pointer: RelativePointer|null }) => {

// Convert pixel coordinates to the closest data values

const xAxisInverseScale: InverseScaleFunction|undefined=useXAxisInverseDataSnapScale();

const yAxisInverseScale: InverseScaleFunction|undefined=useYAxisInverseDataSnapScale();

if (pointer==null||xAxisInverseScale==null||yAxisInverseScale==null) {

return null;

const xDataLabel=String(xAxisInverseScale(pointer.relativeX));

const yDataLabel=String(yAxisInverseScale(pointer.relativeY));

return (

<ReferenceLine

y={yDataLabel}

* pointerEvents: none is necessary because without it, browser will detect hovering over the Cross itself

* which makes it trigger mouseLeave on the chart which makes it erase the Cross which looks like it's blinking.

* If we skip pointer events on the cross then we can skip the mouseLeave and the movement is smooth.



# SOURCE: https://recharts.github.io/en-US/api/useYAxisInverseDataSnapScale
---
Title: useYAxisInverseDataSnapScale | Recharts

Markdown Content:
// #region imports and mock data…// #endregion

/**

* This Crosshair component shows how to convert pixel coordinates to data values.

* In effect it still follows the mouse pointer, but instead of showing pixel coordinates,

* it shows the closest data values on both axes.

* It "snaps" to the closest data points using useXAxisInverseDataSnapScale and useYAxisInverseDataSnapScale hooks.

const DomainCrosshair= ({ pointer }: { pointer: RelativePointer|null }) => {

// Convert pixel coordinates to the closest data values

const xAxisInverseScale: InverseScaleFunction|undefined=useXAxisInverseDataSnapScale();

const yAxisInverseScale: InverseScaleFunction|undefined=useYAxisInverseDataSnapScale();

if (pointer==null||xAxisInverseScale==null||yAxisInverseScale==null) {

return null;

const xDataLabel=String(xAxisInverseScale(pointer.relativeX));

const yDataLabel=String(yAxisInverseScale(pointer.relativeY));

return (

<ReferenceLine

y={yDataLabel}

* pointerEvents: none is necessary because without it, browser will detect hovering over the Cross itself

* which makes it trigger mouseLeave on the chart which makes it erase the Cross which looks like it's blinking.

* If we skip pointer events on the cross then we can skip the mouseLeave and the movement is smooth.



# SOURCE: https://recharts.github.io/en-US/api/useXAxisInverseTickSnapScale
---
Title: useXAxisInverseTickSnapScale | Recharts

Markdown Content:
// #region imports and mock data…// #endregion

/**

* This Crosshair component shows how to convert pixel coordinates to data values.

* In effect it still follows the mouse pointer, but instead of showing pixel coordinates,

* it shows the closest data values on both axes.

* It "snaps" to the closest data points using useXAxisInverseTickSnapScale and useYAxisInverseTickSnapScale hooks.

const AxisTickCrosshair= ({ pointer }: { pointer: RelativePointer|null }) => {

// Convert pixel coordinates to the closest data values

const xAxisInverseScale: InverseScaleFunction|undefined=useXAxisInverseTickSnapScale();

const yAxisInverseScale: InverseScaleFunction|undefined=useYAxisInverseTickSnapScale();

if (pointer==null||xAxisInverseScale==null||yAxisInverseScale==null) {

return null;

const xDataLabel=String(xAxisInverseScale(pointer.relativeX));

const yDataLabel=String(yAxisInverseScale(pointer.relativeY));

return (

<ReferenceLine

y={yDataLabel}

* pointerEvents: none is necessary because without it, browser will detect hovering over the Cross itself

* which makes it trigger mouseLeave on the chart which makes it erase the Cross which looks like it's blinking.

* If we skip pointer events on the cross then we can skip the mouseLeave and the movement is smooth.

style={{ pointerEvents: 'none' }}



# SOURCE: https://recharts.github.io/en-US/api/useYAxisInverseTickSnapScale
---
Title: useYAxisInverseTickSnapScale | Recharts

Markdown Content:
// #region imports and mock data…// #endregion

/**

* This Crosshair component shows how to convert pixel coordinates to data values.

* In effect it still follows the mouse pointer, but instead of showing pixel coordinates,

* it shows the closest data values on both axes.

* It "snaps" to the closest data points using useXAxisInverseTickSnapScale and useYAxisInverseTickSnapScale hooks.

const AxisTickCrosshair= ({ pointer }: { pointer: RelativePointer|null }) => {

// Convert pixel coordinates to the closest data values

const xAxisInverseScale: InverseScaleFunction|undefined=useXAxisInverseTickSnapScale();

const yAxisInverseScale: InverseScaleFunction|undefined=useYAxisInverseTickSnapScale();

if (pointer==null||xAxisInverseScale==null||yAxisInverseScale==null) {

return null;

const xDataLabel=String(xAxisInverseScale(pointer.relativeX));

const yDataLabel=String(yAxisInverseScale(pointer.relativeY));

return (

<ReferenceLine

y={yDataLabel}

* pointerEvents: none is necessary because without it, browser will detect hovering over the Cross itself

* which makes it trigger mouseLeave on the chart which makes it erase the Cross which looks like it's blinking.

* If we skip pointer events on the cross then we can skip the mouseLeave and the movement is smooth.

style={{ pointerEvents: 'none' }}



# SOURCE: https://recharts.github.io/en-US/api/createHorizontalChart
---
Title: Recharts

Markdown Content:
### createHorizontalChart

Creates a typed context for horizontal Cartesian charts.

**Motivation:**Recharts components fall back to `any` by default. While explicit typing using Generics (e.g.`>`) works per-component, it becomes tedious and error-prone across an entire chart.

This Chart Helper allows you to perfectly align your data properties and ensure all your charts, axes, and lines work in harmony. Once you define the helper with your generic requirements, all returned components strictly enforce your data structure, catching `dataKey` typos and shape errors early.

**Layout Binding:**Curries the chart definition to statically bind the `layout="horizontal"` property at the component level. By stripping `layout` from the configuration options of generated wrapper components, developers avoid accidentally overriding chart alignments. Evaluates `TComponents`generics at compile-time to reject strictly vertical components natively (`Funnel`,`FunnelChart`) from being passed.

Available since Recharts 3.8

#### Return value

`Function`



# SOURCE: https://recharts.github.io/en-US/api/createVerticalChart
---
Title: Recharts

Markdown Content:
### createVerticalChart

Creates a typed context for vertical Cartesian charts.

**Motivation:**Recharts components fall back to `any` by default. While explicit typing using Generics (e.g.`>`) works per-component, it becomes tedious and error-prone across an entire chart.

This Chart Helper allows you to perfectly align your data properties and ensure all your charts, axes, and lines work in harmony. Once you define the helper with your generic requirements, all returned components strictly enforce your data structure, catching `dataKey` typos and shape errors early.

**Layout Binding:**Curries the chart definition to statically bind the `layout="vertical"` property at the component level. By stripping `layout` from the configuration options of generated wrapper components, developers avoid accidentally overriding chart alignments. Natively supports strictly vertical components like `Funnel` and `FunnelChart`.

Available since Recharts 3.8

#### Return value

`Function`



# SOURCE: https://recharts.github.io/en-US/api/Pie
---
Title: Pie | Recharts

Markdown Content:
*   **Deprecated:** Use the `shape` prop to create each sector. `isActive` designates the "active" shape.

This component is rendered when this graphical item is activated (could be by mouse hover, touch, keyboard, programmatically).

FORMAT:

```
} />

```
*   Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `400`

*   Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `1500`

*   The type of easing function.

DEFAULT: `"ease"`

*   The x-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of container width.

DEFAULT: `"50%"`

Examples:

*   The y-coordinate of center. If set a percentage, the final value is obtained by multiplying the percentage of container height.

DEFAULT: `"50%"`

Examples:

*   The source data. Each element should be an object. The properties of each object represent the values of different data dimensions.

Use the `dataKey` prop to specify which properties to use.

FORMAT:

```
data={[{ name: 'a', value: 12 }]}
data={[{ label: 'foo', measurements: [5, 12] }]}
```

Examples:

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

DEFAULT: `"value"`

Examples:

*   Angle, in degrees, at which the chart should end.

DEFAULT: `360`

*   Hides the whole graphical element when true.

Hiding an element is different from removing it from the chart: Hidden graphical elements are still visible in Legend, and can be included in axis domain calculations, depending on `includeHidden` props of your XAxis/YAxis.

DEFAULT: `false`

*   **Deprecated:** Use the `shape` prop to modify each sector.

The shape of inactive sector.

*   The inner radius of the sectors. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

DEFAULT: `0`

Examples:

*   If set false, animation will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

Examples:

*   Renders one label for each pie sector. Options:

*   `true`: renders default labels;
*   `false`: no labels are rendered;
*   `object` that has `position` prop: the props of LabelList component;
*   `object` that does not have `position` prop: the props of a custom Pie label (similar to Label with position "outside"); this variant supports `labelLine`
*   `ReactElement`: a custom label element;
*   `function`: a render function of custom label.

Also see the `labelLine` prop that draws a line connecting each label to the corresponding sector.

DEFAULT: `false`

FORMAT:

```
} />

```

Examples:

*   If false set, label lines will not be drawn. If true set, label lines will be drawn which have the props calculated internally. If object set, label lines will be drawn which have the props merged by the internal calculated props and the option. If ReactElement set, the option can be the custom label line element. If set a function, the function will be called to render customized label line.

DEFAULT: `true`

FORMAT:

```
} />

```
*   The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"rect"`

*   the max radius of pie

*   The minimum angle of each unzero data.

DEFAULT: `0`

*   Name represents each sector in the tooltip, and legend. This allows you to extract the name from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the name.

DEFAULT: `"name"`

*   The outer radius of the sectors. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy. Function should return a string percentage or number.

DEFAULT: `"80%"`

Examples:

*   The angle between two sectors.

DEFAULT: `0`

FORMAT:

```

```
*   The tabindex of wrapper surrounding the cells.

DEFAULT: `0`

*   Angle in degrees from which the chart should start.

DEFAULT: `0`

*   DEFAULT: `100`

*   The customized event handler of animation end.

*   The customized event handler of animation start.

*   The customized event handler of click on the sectors in this group.

*   The customized event handler of mousedown on the sectors in this group.

*   The customized event handler of mouseenter on the sectors in this group.

*   The customized event handler of mouseleave on the sectors in this group.

*   The customized event handler of mousemove on the sectors in this group.

*   The customized event handler of mouseout on the sectors in this group.

*   The customized event handler of mouseover on the sectors in this group.

*   The customized event handler of mouseup on the sectors in this group.



# SOURCE: https://recharts.github.io/en-US/api/Radar
---
Title: Recharts

Markdown Content:
### Radar

#### Child Components

Radar provides context for these components:

*   ``

#### Props

*   DEFAULT: `true`

*   DEFAULT: `0`

*   Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `0`

*   Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `1500`

*   The type of easing function.

DEFAULT: `"ease"`

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

Examples:

*   Renders a circle element at each data point. Options:

*   `false`: no dots are drawn;
*   `true`: renders the dots with default settings;
*   `object`: the props of the dot. This will be merged with the internal calculated props of each dot;
*   `ReactElement`: the custom dot element;
*   `function`: a render function of the custom dot.

DEFAULT: `false`

*   DEFAULT: `false`

*   If set false, animation of polygon will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

*   Renders one label for each point. Options:

*   `true`: renders default labels;
*   `false`: no labels are rendered;
*   `object`: the props of LabelList component;
*   `ReactElement`: a custom label element;
*   `function`: a render function of custom label.

DEFAULT: `false`

*   The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"rect"`

*   DEFAULT: `0`

*   If set a ReactElement, the shape of radar can be customized. If set a function, the function will be called to render customized shape.

*   DEFAULT: `100`

*   The customized event handler of animation end

*   The customized event handler of animation start



# SOURCE: https://recharts.github.io/en-US/api/RadialBar
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### RadialBar

#### Related Links

#### Parent Components

RadialBar consumes context provided by these components:

*   ``

#### Child Components

RadialBar provides context for these components:

*   ``

#### Props

DEFAULT: `0`

Specifies when the animation should begin, the unit of this option is ms.

DEFAULT: `0`

Specifies the duration of animation, the unit of this option is ms.

DEFAULT: `1500`

The type of easing function.

DEFAULT: `"ease"`

Renders a background for each bar. Options:

*   `false`: no background;
*   `true`: renders default background;
*   `object`: the props of background rectangle;
*   `ReactElement`: a custom background element;
*   `function`: a render function of custom background.

DEFAULT: `false`

Examples:

The width or height of each bar. If the barSize is not specified, the size of the bar will be calculated by the barCategoryGap, barGap and the quantity of bar groups.

DEFAULT: `false`

DEFAULT: `0`

Examples:

The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value.

Examples:

DEFAULT: `false`

DEFAULT: `false`

If set false, animation of radial bars will be disabled. If set "auto", the animation will be disabled in SSR and will respect the user's prefers-reduced-motion system preference for accessibility.

DEFAULT: `"auto"`

Examples:

Renders one label for each data point. Options:

*   `true`: renders default labels;
*   `false`: no labels are rendered;
*   `object`: the props of LabelList component;
*   `ReactElement`: a custom label element;
*   `function`: a render function of custom label.

DEFAULT: `false`

Examples:

The type of icon in legend. If set to 'none', no legend item will be rendered.

DEFAULT: `"rect"`

DEFAULT: `0`

DEFAULT: `0`

Examples:

DEFAULT: `300`

The customized event handler of animation end

The customized event handler of animation start

The customized event handler of click in this chart.

The customized event handler of mousedown in this chart.

The customized event handler of mouseenter in this chart.

The customized event handler of mouseleave in this chart.

The customized event handler of mousemove in this chart.

The customized event handler of mouseout in this chart.

The customized event handler of mouseover in this chart.

The customized event handler of mouseup in this chart.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/PolarAngleAxis
---
Title: Recharts

Markdown Content:
*   When domain of the axis is specified and the type of the axis is 'number', if allowDataOverflow is set to be false, the domain will be adjusted when the minimum value of data is smaller than domain[0] or the maximum value of data is greater than domain[1] so that the axis displays all data values. If set to true, graphic elements (line, area, bars) will be clipped to conform to the specified domain.

DEFAULT: `false`

*   DEFAULT: `false`

*   Allow the axis has duplicated categories or not when the type of axis is "category".

DEFAULT: `true`

*   Tick text rotation angle in degrees. Positive values rotate clockwise, negative values rotate counterclockwise.

DEFAULT: `0`

*   DEFAULT: `0`

*   Controls axis line element. These are be passed as props to SVG `` element representing the axis line. If `true` then the axis line is drawn using props of the PolarAngleAxis component. If `false` then the axis line is not drawn.

Also see `axisLineType` prop to change the shape of the axis line.

DEFAULT: `true`

FORMAT:

```

```
*   The type of axis line.

DEFAULT: `"polygon"`

*   The HTML element's class name

*   The x-coordinate of center. When used inside a chart context, this prop is calculated based on the chart's dimensions, and this prop is ignored.

This is only used when rendered outside a chart context.

DEFAULT: `0`

*   The y-coordinate of center. When used inside a chart context, this prop is calculated based on the chart's dimensions, and this prop is ignored.

This is only used when rendered outside a chart context.

DEFAULT: `0`

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value of this Axis from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of this Axis.

If undefined, it will reuse the dataKey of graphical items.

Examples:

*   Specify the domain of axis when the axis is a number axis.

If undefined, then the domain is calculated based on the data and dataKeys.

The length of domain should be 2, and we will validate the values in domain.

Each element in the array can be a number, 'auto', 'dataMin', 'dataMax', a string like 'dataMin - 20', 'dataMax + 100', or a function that accepts a single argument and returns a number.

If any element of domain is set to be 'auto', comprehensible scale ticks will be calculated, and the final domain of axis is generated by the ticks. If a function, receives '[dataMin, dataMax]', and must return a computed domain as '[min, max]'.

FORMAT:

```

(0 - Math.abs(dataMin)), dataMax => (dataMax * 2)]} />
{ const absMax = Math.max(Math.abs(dataMin), Math.abs(dataMax)); return [-absMax, absMax]; }} />

```
*   If set true, the axis do not display in the chart.

DEFAULT: `false`

*   Ensures that all datapoints within a chart contribute to its domain calculation, even when they are hidden

DEFAULT: `false`

*   Defines a single label for the whole axis. This prop renders one label in the center of the axis line. Useful for labeling the axis as a whole, like "Time (in seconds)" or "Distance (in meters)".

This is not controlling tick labels. If you want to customize tick labels, please see`tickFormatter` or `tick` props.

*   `false`: no label is rendered
*   `string` | `number`: the content of the label
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

*   The name of data. This option will be used in tooltip. If no value was set to this option, the value of dataKey will be used alternatively.

DEFAULT: `"auto"`

*   The orientation of axis text.

DEFAULT: `"outer"`

*   The outer radius of circle grid. If set a percentage, the final value is obtained by multiplying the percentage of maxRadius which is calculated by the width, height, cx, cy.

*   **Deprecated:**

Recharts computes the range automatically based on chart width or height Recharts ignores this prop since 3.0
*   If set to true, the ticks of this axis are reversed.

DEFAULT: `false`

*   Scale function determines how data values are mapped to visual values. In other words, decided the mapping between data domain and coordinate range.

If undefined, or 'auto', the scale function is created internally according to the type of axis and data.

You can define a custom scale, either as a string shortcut to a d3 scale, or as a complete scale definition object.

DEFAULT: `"auto"`

FORMAT:

```

import { scaleLog } from 'd3-scale';
const scale = scaleLog().base(Math.E);

```
*   Defines how the individual label text is rendered. This controls the settings for individual ticks; on a typical axis, there are multiple ticks, depending on your data.

If you want to customize the overall axis label, use the `label` prop instead.

Options:

*   `false`: Do not render any tick labels.
*   `true`: Render tick labels with default settings.
*   `object`: An object of props to be merged into the internally calculated tick props.
*   `ReactElement`: A custom React element to be used as the tick label.
*   `function`: A function that returns a React element for custom rendering of tick labels.

DEFAULT: `true`

*   The count of axis ticks. Not used if 'type' is 'category'.

*   The formatter function of ticks.

*   If false set, tick lines will not be drawn. If true set, tick lines will be drawn which have the props calculated internally. If object set, tick lines will be drawn which have the props merged by the internal calculated props and the option.

DEFAULT: `true`

*   The array of every tick's value and angle.

*   The length of tick line.

DEFAULT: `8`

*   The type of axis.

`category`: Treats data as distinct values. Each value is in the same distance from its neighbors, regardless of their actual numeric difference.

`number`: Treats data as continuous range. Values that are numerically closer are placed closer together on the axis.

`auto`: the type is inferred based on the chart layout.

DEFAULT: `"auto"`

*   The unit of data. This option will be used in tooltip.

*   Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `500`



# SOURCE: https://recharts.github.io/en-US/api/PolarGrid
---
Title: Recharts

Markdown Content:
### PolarGrid

#### Props

*   DEFAULT: `0`

*   The x-coordinate of center. When used inside a chart context, this prop is calculated based on the chart's dimensions, and this prop is ignored.

This is only used when rendered outside a chart context.

*   The y-coordinate of center. When used inside a chart context, this prop is calculated based on the chart's dimensions, and this prop is ignored.

This is only used when rendered outside a chart context.

*   The background color used to fill the space between grid lines.

DEFAULT: `"none"`

*   The opacity of the background used to fill the space between grid lines.

*   The type of polar grids.

DEFAULT: `"polygon"`

*   The radius of the inner polar grid. When used inside a chart context, this prop is calculated based on the chart's dimensions, and this prop is ignored.

This is only used when rendered outside a chart context.

*   The radius of the outer polar grid. When used inside a chart context, this prop is calculated based on the chart's dimensions, and this prop is ignored.

This is only used when rendered outside a chart context.

*   The array of every line grid's angle.

*   The array of every circle grid's radius.

*   DEFAULT: `true`

*   DEFAULT: `0`

*   The stroke color. If "none", no line will be drawn.

DEFAULT: `"#ccc"`

*   The pattern of dashes and gaps used to paint the lines of the grid.

*   The width of the stroke.

DEFAULT: `1`

*   Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `-100`



# SOURCE: https://recharts.github.io/en-US/api/PolarRadiusAxis
---
Title: Recharts

Markdown Content:
*   When domain of the axis is specified and the type of the axis is 'number', if allowDataOverflow is set to be false, the domain will be adjusted when the minimum value of data is smaller than domain[0] or the maximum value of data is greater than domain[1] so that the axis displays all data values. If set to true, graphic elements (line, area, bars) will be clipped to conform to the specified domain.

DEFAULT: `false`

*   Allow the ticks of axis to be decimals or not.

DEFAULT: `false`

*   Allow the axis has duplicated categories or not when the type of axis is "category".

DEFAULT: `true`

*   The angle of the whole axis: the line, ticks and labels, everything.

This is different from other graphical elements where angle usually means the angle of text. Here, it means the angle of everything.

DEFAULT: `0`

*   Determines how the axis line is drawn. Options:

*   `true`: the axis line is drawn with default props;
*   `false`: the axis line is not visible;
*   `object`: passed as props to SVG `` element representing the axis line.

DEFAULT: `true`

FORMAT:

```

```

*   The HTML element's class name

*   The data that you provide via the `data` prop is an array of objects. Each object can have multiple properties, each representing a different data dimension. Use the `dataKey` prop to specify which property (or dimension) to use for this component.

Typically, you will want to have one dataKey on the X axis, and different dataKey on the Y axis, where they extract different values from the same data objects.

Decides how to extract the value of this Axis from the data:

*   `string`: the name of the field in the data object;
*   `number`: the index of the field in the data;
*   `function`: a function that receives the data object and returns the value of this Axis.

If undefined, it will reuse the dataKey of graphical items.

*   Specify the domain of axis when the axis is a number axis.

If undefined, then the domain is calculated based on the data and dataKeys.

The length of domain should be 2, and we will validate the values in domain.

Each element in the array can be a number, 'auto', 'dataMin', 'dataMax', a string like 'dataMin - 20', 'dataMax + 100', or a function that accepts a single argument and returns a number.

If any element of domain is set to be 'auto', comprehensible scale ticks will be calculated, and the final domain of axis is generated by the ticks. If a function, receives '[dataMin, dataMax]', and must return a computed domain as '[min, max]'.

FORMAT:

```

(0 - Math.abs(dataMin)), dataMax => (dataMax * 2)]} />
{ const absMax = Math.max(Math.abs(dataMin), Math.abs(dataMax)); return [-absMax, absMax]; }} />

```
*   If set true, the axis do not display in the chart.

DEFAULT: `false`

*   Ensures that all datapoints within a chart contribute to its domain calculation, even when they are hidden

DEFAULT: `false`

*   Defines a single label for the whole axis. This prop renders one label in the center of the axis line. Useful for labeling the axis as a whole, like "Time (in seconds)" or "Distance (in meters)".

This is not controlling tick labels. If you want to customize tick labels, please see`tickFormatter` or `tick` props.

*   `false`: no label is rendered
*   `string` | `number`: the content of the label
*   `object`: the props of LabelList component
*   `ReactElement`: a custom label element
*   `function`: a render function of custom label

DEFAULT: `false`

*   The name of data. This option will be used in tooltip. If no value was set to this option, the value of dataKey will be used alternatively.

DEFAULT: `"auto"`

*   The orientation of axis text.

DEFAULT: `"right"`

*   DEFAULT: `0`

*   **Deprecated:**

Recharts computes the range automatically based on chart width or height Recharts ignores this prop since 3.0
*   If set to true, the ticks of this axis are reversed.

DEFAULT: `false`

*   Scale function determines how data values are mapped to visual values. In other words, decided the mapping between data domain and coordinate range.

If undefined, or 'auto', the scale function is created internally according to the type of axis and data.

You can define a custom scale, either as a string shortcut to a d3 scale, or as a complete scale definition object.

DEFAULT: `"auto"`

FORMAT:

```

import { scaleLog } from 'd3-scale';
const scale = scaleLog().base(Math.E);

```
*   Defines how the individual label text is rendered. This controls the settings for individual ticks; on a typical axis, there are multiple ticks, depending on your data.

If you want to customize the overall axis label, use the `label` prop instead.

Options:

*   `false`: Do not render any tick labels.
*   `true`: Render tick labels with default settings.
*   `object`: An object of props to be merged into the internally calculated tick props.
*   `ReactElement`: A custom React element to be used as the tick label.
*   `function`: A function that returns a React element for custom rendering of tick labels.

DEFAULT: `true`

*   The count of axis ticks. Not used if 'type' is 'category'.

DEFAULT: `5`

*   The formatter function of tick.

*   If false set, tick lines will not be drawn. If true set, tick lines will be drawn which have the props calculated internally. If object set, tick lines will be drawn which have the props merged by the internal calculated props and the option.

DEFAULT: `true`

*   The type of axis.

`category`: Treats data as distinct values. Each value is in the same distance from its neighbors, regardless of their actual numeric difference.

`number`: Treats data as continuous range. Values that are numerically closer are placed closer together on the axis.

`auto`: the type is inferred based on the chart layout.

DEFAULT: `"auto"`

*   The unit of data. This option will be used in tooltip.

*   Z-Index of this component and its children. The higher the value, the more on top it will be rendered. Components with higher zIndex will appear in front of components with lower zIndex. If undefined or 0, the content is rendered in the default layer without portals.

DEFAULT: `500`

*   The customized event handler of click on the ticks of this axis

*   The customized event handler of mousedown on the ticks of this axis

*   The customized event handler of mouseenter on the ticks of this axis

*   The customized event handler of mouseleave on the ticks of this axis

*   The customized event handler of mousemove on the ticks of this axis

*   The customized event handler of mouseout on the ticks of this axis

*   The customized event handler of mouseover on the ticks of this axis

*   The customized event handler of mouseup on the ticks of this axis



# SOURCE: https://recharts.github.io/en-US/api/createRadialChart
---
Title: Recharts

Markdown Content:
### createRadialChart

Creates a typed context for radial Polar charts.

**Motivation:**Recharts components fall back to `any` by default. While explicit typing using Generics works per-component, it becomes tedious and error-prone across an entire chart.

This Chart Helper allows you to perfectly align your data properties and ensure all your charts and layers work in harmony. Once you define the helper with your generic requirements, all returned components strictly enforce your data structure, catching `dataKey` typos and shape errors early.

**Layout Binding:**Curries chart definitions to strictly bind `layout="radial"` prop behavior statically onto components. By wrapping the chart implementations, it completely masks the `layout` prop on initialization to prevent runtime faults. Evaluates `TComponents` generics at compile-time to reject centric-only elements natively (`Radar`, `RadarChart`, etc.)

Available since Recharts 3.8

#### Return value

`Function`



# SOURCE: https://recharts.github.io/en-US/api/createCentricChart
---
Title: Recharts

Markdown Content:
### createCentricChart

Creates a typed context for centric Polar charts.

**Motivation:**Recharts components fall back to `any` by default. While explicit typing using Generics works per-component, it becomes tedious and error-prone across an entire chart.

This Chart Helper allows you to perfectly align your data properties and ensure all your charts and axes work in harmony. Once you define the helper with your generic requirements, all returned components strictly enforce your data structure, catching `dataKey` typos and shape errors early.

**Layout Binding:**Curries chart definitions to strictly bind `layout="centric"` prop behavior statically onto components. By wrapping the chart implementations, it completely masks the `layout` prop on initialization to prevent regressions. Evaluates `TComponents` generics at compile-time to reject radial-only elements natively (`RadialBar`, `Pie`, etc.)

Available since Recharts 3.8

#### Return value

`Function`



# SOURCE: https://recharts.github.io/en-US/api/usePolarChartLayout
---
Title: usePolarChartLayout | Recharts

Markdown Content:
# usePolarChartLayout | Recharts

Menu

*   Guide

*   Examples

### usePolarChartLayout

Returns the chart layout only for Polar charts.

Returns `centric` or `radial` for Polar charts. Returns `undefined` for non-Polar charts or outside chart context.

Available since Recharts 3.9

*   Lily
*   Mike

Copy to clipboard

import { RadarChart,Radar,PolarAngleAxis,PolarRadiusAxis,Legend,PolarGrid } from'recharts';

import { RechartsDevtools } from'@recharts/devtools';

Inspect Hook:

useChartWidth: 500

useChartHeight: 500

Add Annotation:

Horizontal Line Vertical Line Circle Rectangle Label Freeform Line Crosshair

Snap to Data:

No snapping Snap to data points Snap to axis ticks

Annotations (0):

No annotations yet

#### Return value

`"centric" | "radial" | undefined`

The Polar chart layout, or `undefined`.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Cross
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Cross

#### Related Links

#### Props

Height of the cross in pixels.

Examples:

The x-coordinate of the top left point in the boundary box of the cross.

Examples:

The y-coordinate of the top left point in the boundary box of the cross.

Examples:

Width of the cross in pixels.

Examples:

The x-coordinate of the vertical line of the cross in pixels.

Examples:

The y-coordinate of the horizontal line of the cross in pixels.

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Curve
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Curve

#### Props

Baseline of the area:

*   number: uses the corresponding axis value as a flat baseline;
*   an array of coordinates: describes a custom baseline path.

Whether to connect the curve across null points.

DEFAULT: `false`

Examples:

This option affects the interpolation algorithm when the `type` prop is set to 'monotone'. It also specifies the type of baseline when the curve is closed.

The coordinates of all the points in the curve, like an array of objects with x and y coordinates.

The pattern of dashes and gaps used to paint the line.

FORMAT:

```
strokeDasharray="5 5"
strokeDasharray={10}
```

Examples:

*   [https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-dasharray](https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/stroke-dasharray)

The interpolation type of curve. Allows custom interpolation function.

DEFAULT: `"linear"`

Examples:

*   [https://d3js.org/d3-shape/curve](https://d3js.org/d3-shape/curve)

The customized event handler of click on the curve

The customized event handler of mousedown on the curve

The customized event handler of mouseenter on the curve

The customized event handler of mouseleave on the curve

The customized event handler of mousemove on the curve

The customized event handler of mouseout on the curve

The customized event handler of mouseover on the curve

The customized event handler of mouseup on the curve

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Dot
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Dot

Renders a dot in the chart.

#### Props

The x-coordinate of center in pixels.

The y-coordinate of center in pixels.

The radius of dot.

The customized event handler of mousedown in this chart.

The customized event handler of mouseenter in this chart.

The customized event handler of mouseleave in this chart.

The customized event handler of mousemove in this chart.

The customized event handler of mouseout in this chart.

The customized event handler of mouseover in this chart.

The customized event handler of mouseup in this chart.

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Polygon
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Polygon

#### Props

The coordinates of all the vertexes of the polygon, like an array of objects with x and y coordinates.

The customized event handler of click on the polygon

The customized event handler of mousedown on the polygon

The customized event handler of mouseenter on the polygon

The customized event handler of mouseleave on the polygon

The customized event handler of mousemove on the polygon

The customized event handler of mouseout on the polygon

The customized event handler of mouseover on the polygon

The customized event handler of mouseup on the polygon

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Rectangle
---
Title: Recharts

Markdown Content:
### Rectangle

Renders a rectangle element. Unlike the[rect SVG element](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/rect), this component supports rounded corners and animation.

#### Related Links

#### Props

*   DEFAULT: `0`

*   DEFAULT: `1500`

*   DEFAULT: `"ease"`

*   Height of the rectangle in pixels.

DEFAULT: `0`

*   DEFAULT: `false`

*   DEFAULT: `false`

*   The radius of corners.

If you provide a single number, it applies to all four corners. If you provide an array of four numbers, they apply to top-left, top-right, bottom-right, bottom-left corners respectively.

DEFAULT: `0`

*   Width of the rectangle in pixels.

DEFAULT: `0`

*   The x-coordinate of top left point of the rectangle.

DEFAULT: `0`

*   The y-coordinate of top left point of the rectangle.

DEFAULT: `0`

*   The customized event handler of click on the rectangle

*   The customized event handler of mousedown on the rectangle

*   The customized event handler of mouseenter on the rectangle

*   The customized event handler of mouseleave on the rectangle

*   The customized event handler of mousemove on the rectangle

*   The customized event handler of mouseout on the rectangle

*   The customized event handler of mouseover on the rectangle

*   The customized event handler of mouseup on the rectangle



# SOURCE: https://recharts.github.io/en-US/api/Sector
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Sector

#### Related Links

#### Props

DEFAULT: `false`

The radius of corners.

DEFAULT: `0`

The x-coordinate of center.

DEFAULT: `0`

Examples:

The y-coordinate of center.

DEFAULT: `0`

Examples:

The end angle of the sector.

DEFAULT: `0`

Examples:

Whether force to render round corner when the angle of sector is very small

DEFAULT: `false`

The inner radius of the sector.

DEFAULT: `0`

Examples:

The outer radius of the sector.

DEFAULT: `0`

Examples:

The start angle of the sector.

DEFAULT: `0`

Examples:

The customized event handler of click on the sector

Examples:

The customized event handler of mousedown on the sector

The customized event handler of mouseenter on the sector

The customized event handler of mouseleave on the sector

The customized event handler of mousemove on the sector

The customized event handler of mouseout on the sector

The customized event handler of mouseover on the sector

The customized event handler of mouseup on the sector

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Trapezoid
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Trapezoid

#### Related Links

#### Props

DEFAULT: `0`

DEFAULT: `1500`

DEFAULT: `"ease"`

Height of the trapezoid in pixels.

DEFAULT: `0`

If set to true, trapezoid will update and render with a gradual fade-in animation from left to right.

DEFAULT: `false`

Width of the lower horizontal side of the trapezoid in pixels.

DEFAULT: `0`

Width of the upper horizontal side of the trapezoid in pixels.

DEFAULT: `0`

The x-coordinate of top left point of the trapezoid.

DEFAULT: `0`

The y-coordinate of top left point of the trapezoid.

DEFAULT: `0`

The customized event handler of click on the trapezoid

The customized event handler of mousedown on the trapezoid

The customized event handler of mouseenter on the trapezoid

The customized event handler of mouseleave on the trapezoid

The customized event handler of mousemove on the trapezoid

The customized event handler of mouseout on the trapezoid

The customized event handler of mouseover on the trapezoid

The customized event handler of mouseup on the trapezoid

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Symbols
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### Symbols

Renders a symbol from a set of predefined shapes.

#### Related Links

#### Props

Examples:

Examples:

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`



# SOURCE: https://recharts.github.io/en-US/api/Animation
---
Title: Page Not Found - Recharts

Warning: Target URL returned error 404: Not Found

Markdown Content:
## 404

Page not found



# SOURCE: https://recharts.github.io/en-US/api/interpolate
---
Title: Recharts

Markdown Content:
# Recharts

Menu

*   Guide

*   Examples

### interpolate

Function to interpolate between two numbers. If both start and end are numbers, it calculates the interpolated value based on the parameter t (0 to 1). If either start or end is not a number, it returns the end value directly.

You will typically use this function when implementing custom animations.

`t` can be outside the (0, 1) range, depending on easing.

This one interpolates only numbers; if you want to interpolate colors or strings then perhaps see[d3-interpolate](https://d3js.org/d3-interpolate).

Available since Recharts 3.9

#### Return value

`number`

#### Props

the final value (when t=1)

the starting value (when t=0)

t interpolation factor; values in [0, 1] interpolate between start and end, and values outside that range extrapolate

Released under the [MIT License](https://opensource.org/licenses/MIT)

Copyright (c) 2016-2026 Recharts Group

Commit: `a9473f64`


