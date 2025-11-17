/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-07-17 14:25:33
 */
import { shallowMount } from '@vue/test-utils'
import TrDictionary from '@/components/TrExtendComp/TrDictionary'
describe('TrDictionary.vue', () => {
  let wrapper

  beforeEach(() => {
    wrapper = shallowMount(TrDictionary, {
      propsData: {
        dicType: 'testDicType'
      },
      mocks: {
        $commonCacheGet: jest.fn().mockResolvedValue({
          result: [
            { code: '1', value: 'Value 1' },
            { code: '2', value: 'Value 2' }
          ]
        })
      }
    })
  })

  it('检查数据字典created加载数据', () => {
    expect(wrapper.vm.dics).toEqual([
      { code: '1', value: 'Value 1' },
      { code: '2', value: 'Value 2' }
    ])
  })

  it('文本模式空值展示-', async () => {
    wrapper.setProps({ textMode: true })
    wrapper.setProps({ value: null })

    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toBe('-')

    wrapper.setProps({ value: false })
    expect(wrapper.text()).toBe('-')

    wrapper.setProps({ value: undefined })
    expect(wrapper.text()).toBe('-')

    wrapper.setProps({ value: '' })
    expect(wrapper.text()).toBe('-')
  })

  it('文本模式下字典值指定展示颜色', async () => {
    wrapper.setProps({ textMode: true, value: '1', color: 'red' })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('span').attributes('style')).toBe('color: red;')
    expect(wrapper.text()).toBe('Value 1')
  })

  it('组件watch监听value赋值dictionaryValue', async () => {
    wrapper.setProps({ value: '1' })
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.dictionaryValue).toBe('1')
  })

  it('selectChange方法触发 input change redundant三个事件', async () => {
    wrapper.vm.dictionaryValue = '2'
    wrapper.vm.selectChange('2')
    await wrapper.vm.$nextTick()
    expect(wrapper.emitted('input')).toEqual([['2']])
    expect(wrapper.emitted('change')).toEqual([[{ value: '2', obj: { code: '2', value: 'Value 2' } }]])
    expect(wrapper.emitted('redundant')).toEqual([[{ value: '2', obj: { code: '2', value: 'Value 2' } }]])
  })
})
