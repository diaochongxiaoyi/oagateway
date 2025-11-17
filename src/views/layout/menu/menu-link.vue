<!--
 * @Descripttion: 
 * @Version: 1.0
 * @Author: fanqilong fanqilong@jxcc.com
 * @Date: 2023-02-02 10:04:54
-->
<template>
  <!-- eslint-disable vue/require-component-is -->
  <component v-bind="linkProps(to)">
    <slot />
  </component>
</template>

<script>
export default {
  name: 'menu-link',
  props: {
    to: {
      type: String,
      required: true
    }
  },
  methods: {
    linkProps(url) {
      //   if (isExternal(url)) {
      //     return {
      //       is: 'a',
      //       href: url,
      //       target: '_blank',
      //       rel: 'noopener'
      //     }
      //   }
      return {
        is: 'router-link',
        to: url
      }
    }
  }
}
</script>
