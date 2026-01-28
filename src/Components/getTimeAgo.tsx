import React, { useEffect, useState } from 'react';

type TimeAgoProps = {
  date: string | Date;
  refreshInterval?: number; // in milliseconds
};

const getTimeAgo = (date: string | Date): string => {
  const now = new Date();
  const past = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - past.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return `${diffInSeconds} second${diffInSeconds !== 1 ? 's' : ''} ago`;
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes !== 1 ? 's' : ''} ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''} ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) {
    return `${diffInDays} day${diffInDays !== 1 ? 's' : ''} ago`;
  }

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) {
    return `${diffInMonths} month${diffInMonths !== 1 ? 's' : ''} ago`;
  }

  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears} year${diffInYears !== 1 ? 's' : ''} ago`;
};

const TimeAgo: React.FC<TimeAgoProps> = ({ date, refreshInterval = 60000 }) => {
  const [timeAgo, setTimeAgo] = useState<string>(() => getTimeAgo(date));

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeAgo(getTimeAgo(date));
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [date, refreshInterval]);

  return <span>{timeAgo}</span>;
};

export default TimeAgo;
