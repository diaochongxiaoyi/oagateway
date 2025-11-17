/*
 * @Descripttion: pc端组件入口
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-09-20 10:35:36
 */
import Input from './field/input'
import Textarea from './field/textarea'
import Checkbox from './field/checkbox'
import Radio from './field/radio'
import InputNumber from './field/input-number'
import Switch from './field/switch'
import Select from './field/select'
import Date from './field/date'
import RichEditor from './field/rich-editor'
import Link from './field/link'
import Calculate from './field/calculate'
import cascade from './field/cascade'
import userChoice from './field/user-choice'
import positionChoice from './field/position-choice'
import organizationChoice from './field/organization-choice'

import CardLayout from './layout/card-layout'
import TableLayout from './layout/table-layout'
import GridLayout from './layout/grid-layout'
import TitleLayout from './layout/title-layout'
import DividerLayout from './layout/divider-layout'
import DetailTableLayout from './layout/detail-table-layout'

import ImageUploader from './field/image-uploader'
import VideoUploader from './field/video-uploader'
import FileUploader from './field/file-uploader'
import MainTextUplader from './field/main-text-uploader'
import Iframe from './field/iframe'
import opinion from './field/opinion'
import relatedProcess from './field/related-process'
import mainTextOffice from './field/main-text-office'
import combiningText from './field/combining-text'
import dateRange from './field/date-range'
import amount from './field/amount'
import currentUser from './field/current-user'
import currentPosition from './field/current-position'
import currentOrganization from './field/current-organization'
import calcDateRange from './field/calc-date-range'
import { componentCategoryEunms } from '../constants'
import CodeRules from './field/code-rules'
/**
 * 内置组件注册
 * @param {*} pluginManager
 */
export function setupComponent(pluginManager) {
  const componentArray = [
    Input,
    Textarea,
    Checkbox,
    Radio,
    InputNumber,
    Switch,
    Select,
    Date,
    RichEditor,
    CardLayout,
    TableLayout,
    GridLayout,
    TitleLayout,
    DividerLayout,
    DetailTableLayout,
    ImageUploader,
    VideoUploader,
    FileUploader,
    Iframe,
    Link,
    MainTextUplader,
    Iframe,
    Calculate,
    userChoice,
    positionChoice,
    organizationChoice,
    opinion,
    combiningText,
    dateRange,
    amount,
    currentUser,
    currentPosition,
    currentOrganization,
    cascade,
    calcDateRange,
    relatedProcess,
    mainTextOffice,
    CodeRules
  ]

  componentArray.forEach(item => {
    pluginManager.registerComponent(item)
  })

  // 设置分组显示
  // 基础组件 BASIC',
  // 高级组件 'ADVANCED',
  // 布局组件 'CONTAINER',
  // 系统组件 'SYSTEM',
  // 自定义组件 'CUSTOM'
  pluginManager.setSchemaGroup([
    {
      title: '基础组件',
      category: componentCategoryEunms.BASIC
    }
  ])
}
