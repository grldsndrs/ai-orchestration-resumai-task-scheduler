import React, { useEffect, useState } from 'react';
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
import { Printer } from 'lucide-react';

import { marked } from 'marked';

export default function PrintDashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null);

  useEffect(() => {
    let unmounted = false;

    const initializeData = async () => {
      let storedData: string | null = null;
      
      const searchParams = new URLSearchParams(window.location.search);
      const vizId = searchParams.get('vizId');

      if (vizId) {
          try {
              const origin = window.location.origin;
              const res = await fetch(`${origin}/api/print/${vizId}`);
              if (res.ok) {
                  const payload = await res.json();
                  if (payload.status === 'SUCCESS' && payload.data) {
                      storedData = payload.data;
                  }
              } else {
                  console.error('[PrintDashboard] Failed to fetch viz data via network. Status:', res.status);
              }
          } catch (e) {
              console.error('[PrintDashboard] Failed to fetch viz data via network', e);
          }
      }

      if (!storedData) {
          storedData = localStorage.getItem('nexus_print_dashboard_data');
      }

      if (storedData && !unmounted) {
        try {
          // Check if it's already an object (sometimes local storage abstractions parse it automatically? No, standard is string)
          const parsed = typeof storedData === 'string' ? JSON.parse(storedData) : storedData;
          setDashboardData(parsed);
        } catch (e) {
          console.error('Failed to parse dashboard data for printing', e);
        }
      }
    };

    initializeData();

    return () => {
      unmounted = true;
    };
  }, []);

  const renderChart = () => {
    if (!dashboardData || !dashboardData.data || dashboardData.data.length === 0) return null;

    // Automatically infer keys if missing
    let xKey = dashboardData.xAxisKey;
    let yKey = dashboardData.dataKey;
    
    if (dashboardData.data && dashboardData.data.length > 0) {
       const firstRow = dashboardData.data[0];
       const keys = Object.keys(firstRow);
       // If the configured keys aren't actually in the data, infer them
       if (!xKey || !keys.includes(xKey)) {
           // Find the first string key
           xKey = keys.find(k => typeof firstRow[k] === 'string') || keys[0];
       }
       if (!yKey || !keys.includes(yKey)) {
           // Find the first number key
           yKey = keys.find(k => typeof firstRow[k] === 'number') || keys[1] || keys[0];
       }
    }

    const { chartType = 'BarChart', annotations = [], series = [] } = dashboardData;

    const ChartComponent = chartType === 'LineChart' ? LineChart :
                           chartType === 'AreaChart' ? AreaChart :
                           chartType === 'ComposedChart' ? ComposedChart :
                           BarChart;
    
    return (
      <ChartComponent width={800} height={500} data={dashboardData.data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
        <XAxis dataKey={xKey || 'name'} stroke="#374151" tick={{ fill: '#374151' }} />
        <YAxis stroke="#374151" tick={{ fill: '#374151' }} />
        <Tooltip contentStyle={{ backgroundColor: '#fff' }} />
        <Legend wrapperStyle={{ paddingTop: '20px' }} />
        
        {/* Render Annotations (ReferenceLine / ReferenceArea) */}
        {annotations.map((ann: any, i: number) => {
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
           series.map((s: any, i: number) => {
             if (s.type === 'Line') return <Line key={i} type="monotone" dataKey={s.dataKey} stroke={s.stroke || "#0f172a"} />;
             if (s.type === 'Area') return <Area key={i} type="monotone" dataKey={s.dataKey} fill={s.fill || "#0f172a"} stroke={s.stroke || "#0f172a"} />;
             return <Bar key={i} dataKey={s.dataKey} fill={s.fill || "#0f172a"} radius={[4, 4, 0, 0]} />;
           })
        ) : (
           <Bar dataKey={yKey || 'value'} fill="#0f172a" radius={[4, 4, 0, 0]} animationDuration={0} />
        )}
      </ChartComponent>
    );
  };

  if (!dashboardData) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white text-slate-800">
        <p>No dashboard data found for printing. Please initiate print from the application.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-black p-4 sm:p-8 print:p-0 print:bg-white flex flex-col items-center">
        
      {/* Studio Header (Hidden in actual print) */}
      <div className="w-full max-w-[8.5in] flex justify-between items-center print:hidden mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-700">Print Preview Space</h2>
          </div>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded shadow hover:bg-indigo-700 transition-colors"
          >
            <Printer size={18} />
            Print to PDF
          </button>
      </div>

      {/* The Printable "Sheet" */}
      <div className="w-full max-w-[8.5in] min-h-[11in] mx-auto flex flex-col gap-8 bg-white shadow-xl border-4 border-amber-500 print:border-none print:shadow-none p-10 sm:p-16 print:p-0">
        
        {/* If this print view has segments, display them sequentially */}
        {dashboardData.segments && dashboardData.segments.length > 0 ? (
          dashboardData.segments.map((segment: any, index: number) => {
            if (segment.type === 'html') {
              return (
                <div key={index} className="my-4">
                  <div className="prose prose-slate max-w-none text-slate-800 leading-relaxed print:text-black" dangerouslySetInnerHTML={{ __html: segment.content }} />
                </div>
              );
            } else if (segment.type === 'chart') {
              const dummyData = { ...segment.data }; // ensure correct xKey/yKey derivation inside renderChart
              // inline renderChart logic for segments here or pass to a helper
              const chartData = segment.data;
              let xKey = chartData.xAxisKey;
              let yKey = chartData.dataKey;
              
              if (chartData.data && chartData.data.length > 0) {
                 const firstRow = chartData.data[0];
                 const keys = Object.keys(firstRow);
                 if (!xKey || !keys.includes(xKey)) {
                     xKey = keys.find(k => typeof firstRow[k] === 'string') || keys[0];
                 }
                 if (!yKey || !keys.includes(yKey)) {
                     yKey = keys.find(k => typeof firstRow[k] === 'number') || keys[1] || keys[0];
                 }
              }

              const { chartType = 'BarChart', annotations = [], series = [] } = chartData;
              const ChartComponent = chartType === 'LineChart' ? LineChart :
                                     chartType === 'AreaChart' ? AreaChart :
                                     chartType === 'ComposedChart' ? ComposedChart :
                                     BarChart;

              return (
                <div key={index} className="w-full flex flex-col justify-center my-8">
                  {chartData.title && (
                     <div className="mb-6 text-center">
                       <h2 className="text-2xl font-bold font-sans text-black">{chartData.title}</h2>
                       {chartData.description && (
                         <p className="text-md text-gray-700 max-w-3xl mx-auto mt-2 print:text-black">{chartData.description}</p>
                       )}
                     </div>
                  )}
                  {chartData.data && chartData.data.length > 0 && (
                  <div className="w-full h-[500px] print:h-[600px]" style={{ minHeight: '500px', width: '100%' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ChartComponent data={chartData.data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                        <XAxis dataKey={xKey || 'name'} stroke="#374151" tick={{ fill: '#374151' }} />
                        <YAxis stroke="#374151" tick={{ fill: '#374151' }} />
                        <Tooltip contentStyle={{ backgroundColor: '#fff' }} />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        
                        {annotations.map((ann: any, i: number) => {
                          if (ann.type === 'ReferenceLine') {
                            return <ReferenceLine key={i} x={ann.x} y={ann.y} stroke={ann.stroke || 'red'} label={ann.label} />;
                          }
                          if (ann.type === 'ReferenceArea') {
                            return <ReferenceArea key={i} x1={ann.x1} x2={ann.x2} y1={ann.y1} y2={ann.y2} fill={ann.fill || 'red'} fillOpacity={ann.fillOpacity || 0.1} />;
                          }
                          return null;
                        })}
                        
                        {series && series.length > 0 ? (
                           series.map((s: any, i: number) => {
                             if (s.type === 'Line') return <Line key={i} type="monotone" dataKey={s.dataKey} stroke={s.stroke || "#0f172a"} />;
                             if (s.type === 'Area') return <Area key={i} type="monotone" dataKey={s.dataKey} fill={s.fill || "#0f172a"} stroke={s.stroke || "#0f172a"} />;
                             return <Bar key={i} dataKey={s.dataKey} fill={s.fill || "#0f172a"} radius={[4, 4, 0, 0]} />;
                           })
                        ) : (
                           <Bar dataKey={yKey || 'value'} fill="#0f172a" radius={[4, 4, 0, 0]} animationDuration={0} />
                        )}
                      </ChartComponent>
                    </ResponsiveContainer>
                  </div>
                  )}
                </div>
              );
            }
            return null;
          })
        ) : (
          <>
            {/* If this print view has a document draft attached before the chart, display it */}
            {dashboardData.documentText && (
              <div className="mt-4">
                <div className="prose prose-slate max-w-none text-slate-800 leading-relaxed print:text-black" dangerouslySetInnerHTML={{ __html: dashboardData.documentText }} />
              </div>
            )}

            {/* Interactive Chart container - expands fully */}
            {dashboardData.data && dashboardData.data.length > 0 && (
            <div className="w-full flex flex-col justify-center mt-8 mb-8">
                {(!dashboardData.documentText && dashboardData.title) && (
                  <div className="mb-6 text-center">
                    <h2 className="text-2xl font-bold font-sans text-black">{dashboardData.title}</h2>
                    {dashboardData.description && (
                      <p className="text-md text-gray-700 max-w-3xl mx-auto mt-2 print:text-black">{dashboardData.description}</p>
                    )}
                  </div>
                )}
                <div className="w-full h-[500px] print:h-[600px]" style={{ minHeight: '500px', width: '100%' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    {renderChart()}
                  </ResponsiveContainer>
                </div>
                {(dashboardData.documentText && dashboardData.title) && (
                  <div className="mt-4 text-center">
                    <h3 className="text-lg font-bold font-sans text-black">{dashboardData.title}</h3>
                    {dashboardData.description && (
                      <p className="text-sm text-gray-700 max-w-3xl mx-auto mt-1 print:text-black">{dashboardData.description}</p>
                    )}
                  </div>
                )}
            </div>
            )}

            {/* If this print view has text after the chart, display it */}
            {dashboardData.documentPostText && (
              <div className="mb-4">
                <div className="prose prose-slate max-w-none text-slate-800 leading-relaxed print:text-black" dangerouslySetInnerHTML={{ __html: dashboardData.documentPostText }} />
              </div>
            )}
          </>
        )}

        {dashboardData.fallbackText && (
          <div className="mt-8 border-t pt-4 print:border-black">
            <h2 className="text-xl font-bold mb-4">Fallback Content</h2>
            <div className="whitespace-pre-wrap font-mono text-sm text-gray-700 bg-gray-50 p-4 rounded print:bg-transparent print:p-0 border overflow-x-auto print:border-none">
              {dashboardData.fallbackText}
            </div>
          </div>
        )}



      </div>

      {/* CSS for print mode */}
      <style>{`
        html, body, #root {
          overflow: visible !important;
          height: auto !important;
          position: relative !important;
          background-color: white !important;
        }
        @media print {
          /* Ensure charts are not split across pages */
          .recharts-wrapper {
            page-break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}
