/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2022-06-02 08:15:40
 * @LastEditors: Please set LastEditors
 * @LastEditTime: 2022-06-30 14:01:34
 */
module.exports = {
  'src/**/*.js': ['eslint --fix', 'prettier --write'],
  'src/**/*.vue': ['eslint --fix', 'prettier --write'],
  'src/**/*.{css,scss,sass,stylus}': ['prettier --write']
}
