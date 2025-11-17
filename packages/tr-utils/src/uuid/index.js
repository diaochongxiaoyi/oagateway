/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-13 10:46:15
 */
import { customAlphabet } from 'nanoid'

/**
 * 生成随机字符串 默认nanoid 字母表：0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-
 * @param {*} size
 * @returns
 */
export function uuid(size = 8, alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz') {
  const nanoid = customAlphabet(alphabet)
  return nanoid(size)
}
