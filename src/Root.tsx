import React from 'react';
import {Composition, Folder} from 'remotion';
import {Ad, adSchemaDefaults} from './Ad';
import {FPS, Reel, reelDuration} from './reel/Reel';
import {allReels} from './reel/concepts';
import {HUSS_FPS, HussVideo, hussDefaults, hussDuration} from './huss/HussVideo';
import {HussReal} from './huss/HussReal';
import {HUSS_FAST_DURATION, HussRealFast} from './huss/HussRealFast';
import {HUSS_TURBO_DURATION, HussRealTurbo} from './huss/HussRealTurbo';
import {AnswerFirst, EDU_FPS, answerFirstDuration} from './edu/AnswerFirst';
import {ArtfulDodge, DODGE_FPS, dodgeDuration} from './dodge/ArtfulDodge';
import {SixteenThousand, WORDS_FPS, wordsDuration} from './words/SixteenThousand';
import {DAILY_FPS, DailyDebate, dailyDebateDefaults, dailyDuration} from './daily/DailyDebate';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Trends">
        <Composition
          id="HussHussHuss"
          component={HussVideo}
          durationInFrames={hussDuration(hussDefaults)}
          fps={HUSS_FPS}
          width={1080}
          height={1920}
          defaultProps={hussDefaults}
          calculateMetadata={({props}) => ({durationInFrames: hussDuration(props)})}
        />
        <Composition
          id="HussHussHuss-Realistic"
          component={HussReal}
          durationInFrames={hussDuration(hussDefaults)}
          fps={HUSS_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="HussHussHuss-Fast"
          component={HussRealFast}
          durationInFrames={HUSS_FAST_DURATION}
          fps={HUSS_FPS}
          width={1080}
          height={1920}
          defaultProps={{withMusic: true}}
        />
        <Composition
          id="HussHussHuss-Fast-VoiceOnly"
          component={HussRealFast}
          durationInFrames={HUSS_FAST_DURATION}
          fps={HUSS_FPS}
          width={1080}
          height={1920}
          defaultProps={{withMusic: false}}
        />
        <Composition
          id="HussHussHuss-Turbo"
          component={HussRealTurbo}
          durationInFrames={HUSS_TURBO_DURATION}
          fps={HUSS_FPS}
          width={1080}
          height={1920}
          defaultProps={{withMusic: true}}
        />
        <Composition
          id="HussHussHuss-Turbo-VoiceOnly"
          component={HussRealTurbo}
          durationInFrames={HUSS_TURBO_DURATION}
          fps={HUSS_FPS}
          width={1080}
          height={1920}
          defaultProps={{withMusic: false}}
        />
      </Folder>
      <Folder name="Edu">
        <Composition id="Edu-AnswerFirst" component={AnswerFirst} durationInFrames={answerFirstDuration} fps={EDU_FPS} width={1080} height={1920} defaultProps={{withMusic: true}} />
        <Composition id="Edu-AnswerFirst-VoiceOnly" component={AnswerFirst} durationInFrames={answerFirstDuration} fps={EDU_FPS} width={1080} height={1920} defaultProps={{withMusic: false}} />
              <Composition id="Edu-ArtfulDodge" component={ArtfulDodge} durationInFrames={dodgeDuration} fps={DODGE_FPS} width={1080} height={1920} defaultProps={{withMusic: true}} />
        <Composition id="Edu-ArtfulDodge-VoiceOnly" component={ArtfulDodge} durationInFrames={dodgeDuration} fps={DODGE_FPS} width={1080} height={1920} defaultProps={{withMusic: false}} />
      </Folder>
      <Folder name="Ads">
        <Composition id="Ad-SixteenThousand" component={SixteenThousand} durationInFrames={wordsDuration} fps={WORDS_FPS} width={1080} height={1920} defaultProps={{withMusic: true}} />
        <Composition id="Ad-SixteenThousand-VoiceOnly" component={SixteenThousand} durationInFrames={wordsDuration} fps={WORDS_FPS} width={1080} height={1920} defaultProps={{withMusic: false}} />
      </Folder>
      <Folder name="Daily">
        <Composition
          id="DailyDebate"
          component={DailyDebate}
          durationInFrames={dailyDuration(dailyDebateDefaults)}
          fps={DAILY_FPS}
          width={1080}
          height={1920}
          defaultProps={dailyDebateDefaults}
          calculateMetadata={({props}) => ({durationInFrames: dailyDuration(props)})}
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
