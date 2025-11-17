/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-11-17 13:37:51
 */
import { dpi } from '../dpi'
/**
 * 屏幕像素转物理毫米
 * @param {*} value
 * @param {*} DPI 1in 对应的像素数
 * @param {*} ratio 1 in = 25.4 mm
 * @returns
 */
export function mm2px(value = 0, DPI = dpi().x, ratio = 25.4) {
  return (value / DPI) * ratio
}
