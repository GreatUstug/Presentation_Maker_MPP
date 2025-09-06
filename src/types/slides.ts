import {SlideElement, Background} from './types';
type Slide = {
    id: string;
    background: Background;
    elements: SlideElement[];
    date_created: Date;
    date_updated: Date;
};