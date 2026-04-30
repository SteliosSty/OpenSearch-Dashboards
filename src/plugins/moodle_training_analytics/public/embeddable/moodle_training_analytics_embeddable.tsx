import React from 'react';
import ReactDOM from 'react-dom';

import { CoreStart } from '../../../../core/public';
import { Embeddable, EmbeddableInput, IContainer } from '../../../embeddable/public';

import { MoodleTrainingPanel } from '../components/app';
import { MOODLE_TRAINING_ANALYTICS_EMBEDDABLE } from './constants';

export type MoodleTrainingAnalyticsEmbeddableInput = EmbeddableInput;

export class MoodleTrainingAnalyticsEmbeddable extends Embeddable<
  MoodleTrainingAnalyticsEmbeddableInput
> {
  public readonly type = MOODLE_TRAINING_ANALYTICS_EMBEDDABLE;
  private domNode?: HTMLElement;

  constructor(
    initialInput: MoodleTrainingAnalyticsEmbeddableInput,
    private readonly coreStart: Pick<CoreStart, 'http' | 'notifications'>,
    parent?: IContainer
  ) {
    super(initialInput, {}, parent);
  }

  public render(domNode: HTMLElement) {
    this.domNode = domNode;

    ReactDOM.render(
      <MoodleTrainingPanel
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
