import React from 'react';
import {Composition, Folder} from 'remotion';
import {Ad, adSchemaDefaults} from './Ad';
import {FPS, Reel, reelDuration} from './reel/Reel';
import {concepts} from './reel/concepts';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Reels">
        {Object.entries(concepts).map(([id, props]) => (
          <Composition
            key={id}
            id={`Reel-${id}`}
            component={Reel}
            durationInFrames={reelDuration(props)}
            fps={FPS}
            width={1080}
            height={1920}
            defaultProps={props}
            calculateMetadata={({props: p}) => ({durationInFrames: reelDuration(p)})}
          />
        ))}
      </Folder>
      <Folder name="Starter">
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
      </Folder>
    </>
  );
};
