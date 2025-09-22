type TargetValue<T> = T | undefined | null;

type TargetType = HTMLElement | Element | Window | Document;

export type BasicTarget<T extends TargetType = Element> = | (() => TargetValue<T>) | TargetValue<T>;

export function getTargetElement<T extends TargetType>(target: BasicTarget<T>, defaultElement?: T) {

}
