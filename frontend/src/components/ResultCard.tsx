
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ResultCardProps {
  title: string;
  icon: string;
  headerColor: string;
  children: React.ReactNode;
}

const ResultCard: React.FC<ResultCardProps> = ({ 
  title, 
  icon, 
  headerColor, 
  children 
}) => {
  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
      <CardHeader className={`${headerColor} text-white rounded-t-lg`}>
        <CardTitle className="text-lg">{icon} {title}</CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {children}
      </CardContent>
    </Card>
  );
};

export default ResultCard;
