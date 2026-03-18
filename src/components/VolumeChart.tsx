import React from 'react';
import { LineChart, Line, ResponsiveContainer, YAxis, XAxis, Tooltip } from 'recharts';
import { WorkoutLog } from '../types';

interface Props {
  history: WorkoutLog[];
}

export const VolumeChart: React.FC<Props> = ({ history }) => {
  const data = history.slice(-5).map((log, index) => ({
    name: index + 1,
    volume: log.totalVolume,
  }));

  if (data.length < 2) {
    return (
      <div className="h-10 flex items-center justify-center">
        <span className="text-[8px] font-display text-text-secondary/20 uppercase">Dados insuficientes para gráfico</span>
      </div>
    );
  }

  return (
    <div className="h-16 w-full mt-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line 
            type="monotone" 
            dataKey="volume" 
            stroke="#2D5BFF" 
            strokeWidth={2} 
            dot={{ r: 2, fill: '#2D5BFF' }} 
            activeDot={{ r: 4, stroke: '#FFFFFF', strokeWidth: 1 }}
          />
          <YAxis hide domain={['dataMin - 10', 'dataMax + 10']} />
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="glass p-1 px-2 border-secondary/30 rounded text-[8px] font-mono text-secondary">
                    {payload[0].value} KG
                  </div>
                );
              }
              return null;
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
