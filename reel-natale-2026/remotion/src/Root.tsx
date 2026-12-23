import React from 'react';import {Composition} from 'remotion';import {Reel} from './Reel';import P from './project.json';
export const Root=()=> <Composition id="Reel" component={Reel} durationInFrames={P.tl.total} fps={30} width={1080} height={1920}/>;
