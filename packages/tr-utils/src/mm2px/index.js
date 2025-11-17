/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-17 13:29:52
 */
import { dpi } from '../dpi'
/**
 * 物理毫米转屏幕像素
 * @param {*} value
 * @param {*} DPI 1in 对应的像素数
 * @param {*} ratio 1 in = 25.4 mm
 * @returns
 */
export function mm2px(value = 0, DPI = dpi().x, ratio = 25.4) {
  return Math.round((value / ratio) * DPI)
}
