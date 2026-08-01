import { httpsCallable } from 'firebase/functions';
import { functions } from './client';

export async function callFunction<TInput, TOutput>(name: string, input: TInput): Promise<TOutput> {
  const result = await httpsCallable<TInput, TOutput>(functions, name)(input);
  return result.data;
}
