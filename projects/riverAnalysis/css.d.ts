
declare module '*.svg'
declare module '*.png'
declare module '*.jpg'
declare module '*.jpeg'
declare module '*.gif'
declare module '*.bmp'
declare module '*.tiff'

declare module '*.less'{
    const classes:any;
    export default classes;
}

declare module '*.glb' {
    const content: any;
    export default content;
}
