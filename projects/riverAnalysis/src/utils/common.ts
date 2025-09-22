export const doubleArrToString = (arr: any) => {
  if (arr.length > 0) {
    let str = ''
    arr.map((item: any, index: number) => {
      if (index === arr.length - 1) {
        str += `${item[0]} ${item[1]}`
      } else {
        str += `${item[0]} ${item[1]},`
      }
    })
    return str
  }
}

export const isObject = (value: unknown): value is Record<any, any> => value !== null && typeof value === 'object'

export const isFunction = (value: unknown) : value is (...args: any) => any => typeof value === 'function'

export const isString = (value: unknown): value is string => typeof value === 'string'

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean'

export const isNumber = (value: unknown): value is number => typeof value === 'number'

export const isNull = (value: unknown): value is null => value === null

export const isUndefined = (value: unknown): value is undefined => typeof value === 'undefined'

export const sleep = (num: number) => new Promise((resolve) => {
  setTimeout(() => {
    resolve(true)
  }, num)
})

