import React from 'react';
import {Composition} from 'remotion';
import {Ad, adSchemaDefaults} from './Ad';

// 30fps, 6 seconds. Edit defaultProps (or pass --props) to change copy/colors.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AdSquare"
        component={Ad}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={adSchemaDefaults}
      />
      <Composition
        id="AdVertical"
        component={Ad}
        durationInFrames={180}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={adSchemaDefaults}
      />
    </>
  );
};
