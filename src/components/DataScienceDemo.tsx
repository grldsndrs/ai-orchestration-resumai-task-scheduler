import React from 'react';
import { DataScienceDashboard } from './DataScienceDashboard';

export function DataScienceDemo() {
  const dummyData = [
    { name: 'Jan', value: 400 },
    { name: 'Feb', value: 300 },
    { name: 'Mar', value: 200 },
    { name: 'Apr', value: 278 },
    { name: 'May', value: 189 },
    { name: 'Jun', value: 239 },
    { name: 'Jul', value: 349 },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold mb-2">Data Science Add-in Demo</h1>
        <p className="text-gray-600">
          This demonstrates generating a React/Recharts visualization and capturing it as a Base64 PNG 
          to embed in an Outlook email/item.
        </p>
      </div>

      <DataScienceDashboard 
        title="Monthly User Growth Predictions" 
        data={dummyData} 
        xAxisKey="name" 
        dataKey="value"
      />
      
      <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm text-blue-900">
        <h4 className="font-semibold mb-1">Architecture Note</h4>
        <p>
          Office Add-in items (like emails and meetings) do not run dynamic JavaScript inline. To show data science 
          dashboards, we must rasterize them. Clicking "Embed in Outlook" uses <code>html-to-image</code> to 
          take a snapshot of the graph and inserts it via <code>addFileAttachmentFromBase64Async</code>.
        </p>
      </div>
    </div>
  );
}
