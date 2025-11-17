/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: chenhq chenhaoqiang@jxcc.com
 * @Date: 2022-08-22 12:15:33
 */
import { shallowMount } from '@vue/test-utils'

describe('example', () => {
  it('it render', () => {
    const wrapper = shallowMount({
      name: 'Example',
      data() {
        return { msg: 'hello world' }
      },
      template: '<h1>{{msg}}</h1>'
    })
    expect(wrapper.text()).toMatch('hello world')
  })
})
