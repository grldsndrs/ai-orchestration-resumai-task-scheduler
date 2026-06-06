import React, { useRef, useState } from 'react';
import {
  BarChart, LineChart, AreaChart, ComposedChart,
  Bar, Line, Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ReferenceArea,
  ResponsiveContainer,
} from 'recharts';
import { toPng } from 'html-to-image';
import { Download, RefreshCcw, Mail, Printer } from 'lucide-react';

import { OfficeFormatService } from '../services/OfficeFormatService';

interface DataPoint {
  name: string;
  value: number;
  [key: string]: any;
}

interface DataScienceDashboardProps {
  title?: string;
  description?: string;
  chartType?: string;
  data: DataPoint[];
  xAxisKey?: string;
  dataKey?: string;
  annotations?: any[];
  series?: any[];
}

export function DataScienceDashboard({
  title = 'Data Science Analysis',
  description,
  chartType = 'BarChart',
  data,
  xAxisKey = 'name',
  dataKey = 'value',
  annotations = [],
  series = []
}: DataScienceDashboardProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);

  // Converts the rendered DOM node to a Base64 PNG.
  const handleExportToBase64 = async () => {
    if (!chartRef.current) return null;

    try {
      setIsExporting(true);
      // Generate the base64 data URI using html-to-image
      const dataUrl = await toPng(chartRef.current, {
        cacheBust: true,
        backgroundColor: '#ffffff', // Ensure proper background for Outlook
        style: { margin: '0' },
      });
      setIsExporting(false);
      return dataUrl;
    } catch (err) {
      console.error('Error generating chart image:', err);
      setIsExporting(false);
      return null;
    }
  };

  const handleEmbedInOutlook = async () => {
    try {
      const payload = JSON.stringify({
        action: "DATA_SCIENCE_VISUALIZATION",
        visualization: {
          title, description, chartType, data, xAxisKey, dataKey, annotations, series
        }
      }, null, 2);
      
      const wrappedPayload = `\`\`\`json\n===NEXUS_VIZ_START===\n${payload}\n===NEXUS_VIZ_END===\n\`\`\``;
      
      try {
        await navigator.clipboard.writeText(wrappedPayload);
      } catch (err) {
        // Fallback for cross-origin clipboard isolation in Office iFrames
        const textArea = document.createElement("textarea");
        textArea.value = wrappedPayload;
        textArea.style.position = "fixed";
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.opacity = "0";
        
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
          const successful = document.execCommand('copy');
          if (!successful) throw new Error('Fallback copy command failed.');
        } finally {
          document.body.removeChild(textArea);
        }
      }

      setCopiedToClipboard(true);
      setTimeout(() => setCopiedToClipboard(false), 3000);
    } catch (error) {
      console.error('An error occurred during copying to clipboard:', error);
      alert('Failed to copy to clipboard.');
    }
  };

  const handlePrintInteractive = async () => {
    const printData = {
      title,
      description,
      chartType,
      data,
      xAxisKey,
      dataKey,
      annotations,
      series
    };

    // Save to local storage as fallback for non-isolated environments
    localStorage.setItem('nexus_print_dashboard_data', JSON.stringify(printData));

    try {
      // Use absolute origin specifically honoring loopback shields
      const baseUrl = (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') ? 'https://127.0.0.1:3000' : window.location.origin;
      const res = await fetch(`${baseUrl}/api/print/store`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: printData })
      });
      if (res.ok) {
        const result = await res.json();
        if (result.status === 'SUCCESS' && result.id) {
          window.open(`${baseUrl}/?route=print-dashboard&vizId=${result.id}`, '_blank');
          return;
        }
      }
      throw new Error('Failed to get vizId');
    } catch (e) {
      console.warn('Network print store failed, falling back to local storage URL', e);
      const baseUrl = (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost') ? 'https://127.0.0.1:3000' : window.location.origin;
      window.open(`${baseUrl}/?route=print-dashboard`, '_blank');
    }
  };

  const renderChart = () => {
    const ChartComponent = chartType === 'LineChart' ? LineChart :
                           chartType === 'AreaChart' ? AreaChart :
                           chartType === 'ComposedChart' ? ComposedChart :
                           BarChart;
    
    return (
      <ChartComponent data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xAxisKey} />
        <YAxis />
        <Tooltip contentStyle={{ backgroundColor: '#fff' }} />
        <Legend />
        
        {/* Render Annotations (ReferenceLine / ReferenceArea) */}
        {annotations.map((ann, i) => {
          if (ann.type === 'ReferenceLine') {
            return <ReferenceLine key={i} x={ann.x} y={ann.y} stroke={ann.stroke || 'red'} label={ann.label} />;
          }
          if (ann.type === 'ReferenceArea') {
            return <ReferenceArea key={i} x1={ann.x1} x2={ann.x2} y1={ann.y1} y2={ann.y2} fill={ann.fill || 'red'} fillOpacity={ann.fillOpacity || 0.1} />;
          }
          return null;
        })}
        
        {/* Render Series dynamically or fallback */}
        {series && series.length > 0 ? (
           series.map((s, i) => {
             if (s.type === 'Line') return <Line key={i} type="monotone" dataKey={s.dataKey} stroke={s.stroke || "#4f46e5"} />;
             if (s.type === 'Area') return <Area key={i} type="monotone" dataKey={s.dataKey} fill={s.fill || "#4f46e5"} stroke={s.stroke || "#4f46e5"} />;
             return <Bar key={i} dataKey={s.dataKey} fill={s.fill || "#4f46e5"} radius={[4, 4, 0, 0]} />;
           })
        ) : (
           <Bar dataKey={dataKey} fill="#4f46e5" radius={[4, 4, 0, 0]} />
        )}
      </ChartComponent>
    );
  };

  return (
    <div className="flex flex-col gap-4 border rounded-lg bg-white shadow-sm p-4 w-full">
      <div className="flex flex-row items-center justify-between border-b pb-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
          {description && (
            <p className="text-sm text-gray-600 max-w-2xl">{description}</p>
          )}
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handlePrintInteractive}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-700 border border-slate-300 rounded hover:bg-slate-100 transition-colors"
            title="Open Interactive Print View"
          >
            <Printer className="w-4 h-4" />
            Print HTML
          </button>
          <button
            onClick={handleEmbedInOutlook}
            disabled={isExporting || copiedToClipboard}
            className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white rounded transition-colors ${
              copiedToClipboard ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'
            } disabled:opacity-80`}
            title="Copy visualization JSON to clipboard to paste into an Outlook item"
          >
            {copiedToClipboard ? <Mail className="w-4 h-4" /> : isExporting ? <RefreshCcw className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            {copiedToClipboard ? 'Copied!' : 'Embed in Outlook'}
          </button>
        </div>
      </div>

      <div className="bg-gray-50 flex items-center justify-center p-4 rounded min-h-[300px]">
        {/* We attach the ref here so html-to-image can capture it */}
        <div 
          ref={chartRef} 
          className="w-full h-full min-h-[300px] p-2 bg-white" 
          style={{ width: '600px', height: '300px' }} // Fixed styling helps html-to-image capture accurately
        >
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </div>
      <p className="text-xs text-gray-400 mt-2">
        Note: The chart is rasterized to PNG behind the scenes before embedding because Outlook does not support executing JavaScript or rendering full standard SVGs directly inline.
      </p>
    </div>
  );
}
