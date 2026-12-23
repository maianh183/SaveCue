import type { ApiBindings } from './contracts';
import { dataSourceConfig } from './config';
import { createHttpClient } from './httpClient';

export const apiClient = createHttpClient(dataSourceConfig.apiBaseUrl);
export const apiBindings: ApiBindings = {};
