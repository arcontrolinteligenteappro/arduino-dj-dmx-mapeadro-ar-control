
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { DMXChannel } from '../types';

interface VisualizerProps {
  channels: DMXChannel[];
}

const Visualizer: React.FC<VisualizerProps> = ({ channels }) => {
  return (
    <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800 h-64">
      <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-tighter mb-4 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
        DMX Universe Preview (Ch 1-16)
      </h3>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={channels}>
          <XAxis 
            dataKey="channel" 
            stroke="#52525b" 
            fontSize={10} 
            tickLine={false} 
            axisLine={false}
          />
          <YAxis hide domain={[0, 255]} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '8px', fontSize: '12px' }}
            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {channels.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.value > 0 ? '#06b6d4' : '#27272a'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex justify-between text-[10px] text-zinc-600 mt-2 px-1">
        <span>Channel 1</span>
        <span>Channel 16</span>
      </div>
    </div>
  );
};

export default Visualizer;
