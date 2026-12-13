import React from 'react';
import {Composition, Folder} from 'remotion';
import {Ad, adSchemaDefaults} from './Ad';
import {FPS, Reel, reelDuration} from './reel/Reel';
import {allReels} from './reel/concepts';
import {DAILY_DURATION, DAILY_FPS, DailyDebate, dailyDebateDefaults} from './daily/DailyDebate';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Daily">
        <Composition
          id="DailyDebate"
          component={DailyDebate}
          durationInFrames={DAILY_DURATION}
          fps={DAILY_FPS}
          width={1080}
          height={1920}
          defaultProps={dailyDebateDefaults}
        />
      </Folder>
      <Folder name="Reels">
        {Object.entries(allReels).map(([id, props]) => (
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
