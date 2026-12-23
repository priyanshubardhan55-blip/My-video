import React from 'react';
import { Composition } from 'remotion';
import { CodeToVideo } from './CodeToVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CodeToVideo"
      component={CodeToVideo}
      durationInFrames={300} // 10 seconds at 30fps
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
