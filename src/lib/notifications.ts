import { toast as providerToast } from 'sonner';
import { safeNotice } from './safeNotice';

const notice = (value: any): any => typeof value === 'function'
  ? (...args: any[]) => notice(value(...args))
  : value && typeof value === 'object' && !('$$typeof' in value) && !Array.isArray(value)
    ? { ...value, ...(value.title !== undefined ? { title: notice(value.title) } : {}), ...(value.message !== undefined ? { message: notice(value.message) } : {}), ...(value.description !== undefined ? { description: notice(value.description) } : {}) }
    : safeNotice(value);

const options = (value: any) => value ? { ...value, ...(value.description !== undefined ? { description: notice(value.description) } : {}) } : value;
const methods = new Set(['error', 'warning', 'success', 'info', 'loading', 'message']);

// Keep Sonner IDs, actions and dismissal behaviour while protecting every notice path.
export const toast: typeof providerToast = new Proxy(providerToast, {
  apply(target, thisArg, args) { return Reflect.apply(target, thisArg, [notice(args[0]), options(args[1])]); },
  get(target, property, receiver) {
    const method = Reflect.get(target, property, receiver);
    if (methods.has(String(property))) return (...args: any[]) => method(notice(args[0]), options(args[1]));
    if (property === 'promise') return (promise: any, data: any) => method(promise, data && { ...options(data), loading: notice(data.loading), success: notice(data.success), error: notice(data.error) });
    return method;
  },
});