<template>
  <el-dialog
    :model-value="visible"
    :title="dialogTitle"
    width="900px"
    @update:model-value="$emit('update:visible', $event)"
    @close="handleClose"
  >
    <div class="template-editor">
      <!-- 模板名称 -->
      <div class="form-section">
        <h4>模板名称</h4>
        <el-input
          v-model="form.templateName"
          placeholder="请输入模板名称"
          maxlength="100"
          show-word-limit
        />
      </div>

      <!-- 模板描述 -->
      <div class="form-section">
        <h4>模板上下文描述</h4>
        <el-input
          v-model="form.context"
          placeholder="请输入模板上下文描述"
          :rows="2"
          type="textarea"
        />
      </div>

      <!-- 文本编辑器区域 -->
      <div class="form-section">
        <div class="editor-header">
          <h4>模板内容</h4>
          <div class="editor-tips">
            <el-icon><InfoFilled /></el-icon>
            <span>选中文字后右键选择"设为变量"</span>
          </div>
        </div>
        
        <div class="text-editor-container">
          <div
            ref="editorRef"
            class="text-editor"
            contenteditable="true"
            @input="handleTextInput"
            @paste="handleTextInput"
            @cut="handleTextInput"
            @mouseup="handleMouseUp"
            @keydown="handleKeyDown"
            @contextmenu="handleContextMenu"
          ></div>
          
          <!-- 变量定义面板 -->
          <div class="variables-panel">
            <div class="panel-header">
              <h5>变量定义</h5>
              <el-button size="small" @click="clearVariables" :disabled="!form.variables.length">
                清空
              </el-button>
            </div>
            
            <div class="variables-list">
              <div
                v-for="(variable, index) in form.variables"
                :key="index"
                class="variable-item"
              >
                <div class="variable-header">
                  <span class="variable-name">{{ variable.name }}</span>
                  <el-button
                    type="danger"
                    size="small"
                    @click="removeVariable(index)"
                    :icon="Delete"
                  >
                    删除
                  </el-button>
                </div>
                <el-input
                  v-model="variable.desc"
                  placeholder="变量描述"
                  size="small"
                />
                <div class="variable-preview" v-if="variable.value">
                  <span class="label">默认值：</span>
                  <span class="text">{{ variable.value }}</span>
                </div>
              </div>
              
              <div v-if="!form.variables.length" class="empty-tip">
                暂无变量，请选中文字后设为变量
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 预览区域 -->
      <div class="form-section" v-if="form.variables.length">
        <h4>模板预览</h4>
        <div class="preview-container">
          <pre>{{ previewText }}</pre>
        </div>
      </div>
    </div>

    <!-- 右键菜单 -->
    <div
      v-show="contextMenuVisible"
      class="context-menu"
      :style="contextMenuStyle"
      @click.stop
    >
      <div class="menu-item" @click="setAsVariable">
        <el-icon><EditPen /></el-icon>
        设为变量
      </div>
    </div>

    <!-- 变量命名对话框 -->
    <el-dialog
      v-model="variableDialogVisible"
      title="设置变量"
      width="400px"
      append-to-body
    >
      <el-form :model="variableForm" label-width="80px">
        <el-form-item label="变量名">
          <el-input
            v-model="variableForm.name"
            placeholder="请输入变量名"
            @keyup.enter="confirmVariable"
          />
        </el-form-item>
        <el-form-item label="变量描述">
          <el-input
            v-model="variableForm.desc"
            placeholder="请输入变量描述"
            type="textarea"
            :rows="2"
          />
        </el-form-item>
        <el-form-item label="默认值">
          <el-input
            v-model="variableForm.value"
            placeholder="请输入默认值（可选）"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="variableDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmVariable">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { EditPen, Delete, InfoFilled } from '@element-plus/icons-vue'
import { createTemplate, updateTemplate } from '../../api/template'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  templateData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:visible', 'success'])

const editorRef = ref()
const submitLoading = ref(false)

// 表单数据
const form = reactive({
  templateName: '',
  context: '',
  raw_text: '', // 新增：存储原始模板内容
  variables: []
})

// 右键菜单相关
const contextMenuVisible = ref(false)
const contextMenuStyle = reactive({
  left: '0px',
  top: '0px'
})

// 变量设置对话框
const variableDialogVisible = ref(false)
const variableForm = reactive({
  name: '',
  desc: '',
  value: ''
})

// 当前选中的文本
const selectedText = ref('')
const selectionRange = ref(null)

// 计算属性
const dialogTitle = computed(() => {
  return props.templateData ? '编辑模板' : '新建模板'
})

const previewText = computed(() => {
  let text = form.raw_text
  form.variables.forEach(variable => {
    // 匹配 {变量名} 格式（单大括号）
    const regex = new RegExp(`\\{${variable.name}\\}`, 'g')
    text = text.replace(regex, variable.value || `{${variable.name}}`)
  })
  return text
})

// 监听对话框显示状态和模板数据变化
watch(
  () => [props.visible, props.templateData],
  ([visible, templateData]) => {
    if (visible) {
      if (templateData) {
        // 编辑模式：初始化表单数据
        initFormData()
      } else {
        // 新增模式：重置表单
        form.templateName = ''
        form.context = ''
        form.raw_text = ''
        form.variables = []
        if (editorRef.value) {
          editorRef.value.innerText = ''
        }
      }
    }
  },
  { immediate: true }
)

// 监听模板数据变化
watch(() => props.templateData, (newData) => {
  if (newData && props.visible) {
    console.log('TemplateEditor: 模板数据变化，重新初始化')
    initFormData()
  }
}, { deep: true })

// 方法
const initFormData = () => {
  if (props.templateData) {
    console.log('TemplateEditor: 初始化模板数据:', props.templateData)
    
    // 从模板数据中提取信息 - 使用新的字段名
    form.templateName = props.templateData.templateName || ''
    form.context = props.templateData.context || ''           // 模板上下文描述
    
    // 从jsonTextobject中提取模板内容和变量信息
    if (props.templateData.jsonTextobject) {
      // 模板内容应该是rawText
      if (props.templateData.jsonTextobject.rawText) {
        form.raw_text = props.templateData.jsonTextobject.rawText
      } else {
        form.raw_text = ''
      }
      
      // 变量信息
      if (props.templateData.jsonTextobject.variables) {
        form.variables = props.templateData.jsonTextobject.variables.map(variable => ({
          name: variable.name || '',
          desc: variable.desc || '',
          value: variable.value || ''
        }))
      } else {
        form.variables = []
      }
    } else {
      form.raw_text = ''
      form.variables = []
    }
    
    console.log('TemplateEditor: 初始化后的表单数据:', {
      templateName: form.templateName,
      context: form.context,
      raw_text: form.raw_text,
      variables: form.variables
    })
    
    // 在下一个tick中设置编辑器内容
    nextTick(() => {
      if (editorRef.value) {
        editorRef.value.innerText = form.raw_text
      }
    })
  } else {
    form.templateName = ''
    form.context = ''
    form.raw_text = ''
    form.variables = []
    
    // 清空编辑器
    nextTick(() => {
      if (editorRef.value) {
        editorRef.value.innerText = ''
      }
    })
  }
}

const handleTextInput = () => {
  if (editorRef.value) {
    form.raw_text = editorRef.value.innerText
  }
}

const handleMouseUp = () => {
  const selection = window.getSelection()
  if (selection && selection.toString().trim()) {
    selectedText.value = selection.toString().trim()
    selectionRange.value = selection.getRangeAt(0)
  }
}

const handleKeyDown = (e) => {
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault()
    handleSubmit()
  }
}

const handleContextMenu = (e) => {
  e.preventDefault()
  if (selectedText.value) {
    contextMenuVisible.value = true
    contextMenuStyle.left = e.clientX + 'px'
    contextMenuStyle.top = e.clientY + 'px'
  }
}

const setAsVariable = () => {
  if (selectedText.value) {
    variableForm.name = selectedText.value
    variableForm.desc = ''
    variableForm.value = ''
    variableDialogVisible.value = true
    contextMenuVisible.value = false
  }
}

const confirmVariable = () => {
  if (!variableForm.name.trim()) {
    ElMessage.warning('请输入变量名')
    return
  }
  
  // 检查变量名是否已存在
  const exists = form.variables.some(v => v.name === variableForm.name)
  if (exists) {
    ElMessage.warning('变量名已存在')
    return
  }
  
  // 添加变量
  form.variables.push({
    name: variableForm.name,
    desc: variableForm.desc,
    value: variableForm.value
  })
  
  // 替换文本中的选中内容
  if (editorRef.value && selectionRange.value) {
          const variableText = `{${variableForm.name}}`  // 使用单大括号格式
    selectionRange.value.deleteContents()
    selectionRange.value.insertNode(document.createTextNode(variableText))
    
    // 更新表单内容 - 应该更新 raw_text 而不是 context
    form.raw_text = editorRef.value.innerText
  }
  
  // 重置表单
  variableForm.name = ''
  variableForm.desc = ''
  variableForm.value = ''
  variableDialogVisible.value = false
  selectedText.value = ''
  selectionRange.value = null
}

const removeVariable = (index) => {
  const variable = form.variables[index]
  console.log('删除变量:', variable)
  console.log('删除前的模板内容:', form.raw_text)
  
  if (editorRef.value) {
    // 只删除变量占位符的括号，保留变量名作为普通文字
    const regex = new RegExp(`\\{${variable.name}\\}`, 'g')
    console.log('正则表达式:', regex)
    
    const beforeReplace = form.raw_text
    // 将 {变量名} 替换为 变量名（保留变量名，只删除括号）
    form.raw_text = form.raw_text.replace(regex, variable.name)
    console.log('替换前:', beforeReplace)
    console.log('替换后:', form.raw_text)
    
    // 更新编辑器显示
    editorRef.value.innerText = form.raw_text
  }
  
  // 删除变量
  form.variables.splice(index, 1)
  console.log('删除后的变量列表:', form.variables)
}

const clearVariables = () => {
  // 先删除模板内容中的所有变量括号，保留变量名作为普通文字
  form.variables.forEach(variable => {
    const regex = new RegExp(`\\{${variable.name}\\}`, 'g')
    form.raw_text = form.raw_text.replace(regex, variable.name)
  })
  
  // 清空变量列表
  form.variables = []
  
  // 更新编辑器显示
  if (editorRef.value) {
    editorRef.value.innerText = form.raw_text
  }
}

const handleSubmit = async () => {
  if (!form.templateName.trim()) {
    ElMessage.warning('请输入模板名称')
    return
  }
  
  if (!form.context.trim()) {
    ElMessage.warning('请输入模板内容')
    return
  }
  
  submitLoading.value = true
  
  try {
    // 模拟API调用延迟
    await new Promise((resolve) => setTimeout(resolve, 800))
    
    const templateData = {
      templateName: form.templateName.trim(),
      context: form.context.trim(),           // 模板上下文描述
      templateSort: '业务流程',              // 模板分类
      publisher: 'admin',                    // 发布人
      jsonTextobject: {
        rawText: form.raw_text.trim(),       // 模板实际内容
        variables: form.variables
      }
    }
    
    // 模拟响应
    let mockResponse
    if (props.templateData) {
      // 编辑模式
      mockResponse = { code: 0, msg: '操作成功' }
      ElMessage.success('模板更新成功')
    } else {
      // 新增模式
      mockResponse = { code: 0, msg: '操作成功', data: { templateId: Date.now() } }
      ElMessage.success('模板创建成功')
    }
    
    // TODO: 前后端联测时，取消注释以下真实API调用代码
    // if (props.templateData) {
    //   await updateTemplate({ ...templateData, id: props.templateData.id })
    //   ElMessage.success('模板更新成功')
    // } else {
    //   await createTemplate(templateData)
    //   ElMessage.success('模板创建成功')
    // }
    
    emit('success')
    handleClose()
  } catch (error) {
    console.error('保存模板失败:', error)
    ElMessage.error('保存失败，请重试')
  } finally {
    submitLoading.value = false
  }
}

const handleClose = () => {
  emit('update:visible', false)
  // 重置表单
  form.templateName = ''
  form.context = ''
  form.raw_text = ''
  form.variables = []
  selectedText.value = ''
  selectionRange.value = null
  contextMenuVisible.value = false
  variableDialogVisible.value = false
  
  // 重置编辑器内容
  if (editorRef.value) {
    editorRef.value.innerText = ''
  }
}

// 初始化逻辑已移至 watch 中处理
</script>

<style scoped>
.template-editor {
  padding: 20px;
}

.form-section {
  margin-bottom: 24px;
}

.form-section h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.editor-tips {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #909399;
}

.text-editor-container {
  display: flex;
  gap: 20px;
}

.text-editor {
  flex: 1;
  min-height: 300px;
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.6;
  outline: none;
  resize: vertical;
}

.text-editor:focus {
  border-color: #409eff;
}

.variables-panel {
  width: 300px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fafafa;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-bottom: 1px solid #dcdfe6;
  background: #f5f7fa;
}

.panel-header h5 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.variables-list {
  padding: 12px;
  max-height: 300px;
  overflow-y: auto;
}

.variable-item {
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background: white;
}

.variable-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.variable-name {
  font-weight: 600;
  color: #409eff;
  background: #ecf5ff;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.variable-preview {
  margin-top: 8px;
  padding: 8px;
  background: #f0f9ff;
  border-radius: 4px;
  font-size: 12px;
}

.variable-preview .label {
  color: #606266;
  margin-right: 8px;
}

.variable-preview .text {
  color: #303133;
  font-weight: 500;
}

.empty-tip {
  text-align: center;
  color: #909399;
  font-size: 12px;
  padding: 20px 0;
}

.preview-container {
  padding: 16px;
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  max-height: 200px;
  overflow-y: auto;
}

.preview-container pre {
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 13px;
  line-height: 1.5;
  color: #303133;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.context-menu {
  position: fixed;
  z-index: 3000;
  background: white;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 4px 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  color: #303133;
}

.menu-item:hover {
  background: #f5f7fa;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

