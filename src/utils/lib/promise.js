/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-11-14 08:18:30
 */
export function sync(p) {
  return p.then(d => [null, d]).catch(e => [e])
}
