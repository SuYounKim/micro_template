import GeoTIFF, { fromBlob, fromUrl, fromArrayBuffer } from 'geotiff'
import GeoTIFFImage from 'geotiff/dist-node/geotiffimage'
export default class GeoTiffUtil {
  tiff: GeoTIFF
  img: GeoTIFFImage
  constructor() {}
  async init(blob: string) {
    //this.tiff = await fromBlob(blob);
    let response = await fetch(blob)

    let af = await response.arrayBuffer()

    this.tiff = await fromArrayBuffer(af)
    this.img = await this.tiff.getImage()
    // console.log(this.img, 'await this.tiff.getImage()')
  }
  getBbox(): number[] {
    return this.img.getBoundingBox()
  }
  getEPSGCode() {
    return this.img.geoKeys
  }
  async getRasters(): Promise<any> {
    // console.log(this.img, 'this.img')
    
    return await this.img.readRasters()
  }
  getWidthHeight(): { width: number; height: number } {
    return { width: this.img.getWidth(), height: this.img.getHeight() }
  }
}
