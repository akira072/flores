'use client';
import {Component,type ReactNode} from 'react';

export function SceneUnavailable(){
  return <div className="scene-unavailable" role="status">3D flowers are unavailable on this device. You can still explore every chapter.</div>;
}

export default class SceneBoundary extends Component<{children:ReactNode;onUnavailable:()=>void},{failed:boolean}>{
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onUnavailable();}
  render(){return this.state.failed?<SceneUnavailable/>:this.props.children;}
}
