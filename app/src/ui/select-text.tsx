/** Text with the iPhone's own way to select, from modules/select-text. */

import { requireNativeView } from 'expo';
import type { ComponentType } from 'react';

import type { SelectTextProps } from './select-text.types';

export const SelectText: ComponentType<SelectTextProps> = requireNativeView('SelectText');
