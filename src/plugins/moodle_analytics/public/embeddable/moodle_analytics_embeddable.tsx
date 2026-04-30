import React from 'react';
import ReactDOM from 'react-dom';

import { CoreStart } from '../../../../core/public';
import { Embeddable, EmbeddableInput, IContainer } from '../../../embeddable/public';

import { MoodleAnalyticsPanel } from '../components/app';
import { MOODLE_ANALYTICS_EMBEDDABLE } from './constants';

export type MoodleAnalyticsEmbeddableInput = EmbeddableInput;

export class MoodleAnalyticsEmbeddable extends Embeddable<MoodleAnalyticsEmbeddableInput> {
  public readonly type = MOODLE_ANALYTICS_EMBEDDABLE;
  private domNode?: HTMLElement;

  constructor(
    initialInput: MoodleAnalyticsEmbeddableInput,
    private readonly coreStart: Pick<CoreStart, 'http' | 'notifications'>,
    parent?: IContainer
  ) {
    super(initialInput, {}, parent);
  }

  public render(domNode: HTMLElement) {
    this.domNode = domNode;

    ReactDOM.render(
      <MoodleAnalyticsPanel
        http={this.coreStart.http}
        notifications={this.coreStart.notifications}
        compact={true}
      />,
      domNode
    );
  }

  public destroy() {
    if (this.domNode) ReactDOM.unmountComponentAtNode(this.domNode);
  }
}
