import request from '../utils/request'

// 新增模板
export const createTemplate = (data) => {
  return request({
    url: '/api/admin/templateManagement',
    method: 'post',
    data
  })
}

// 单条查询模板
export const getTemplate = (templateId) => {
  return request({
    url: `/api/admin/templateManagement/detail/${templateId}`,
    method: 'get'
  })
}

// 分页查询模板
export const getTemplateList = (params) => {
  return request({
    url: '/api/template/admin/templateManagement/query',
    method: 'post',
    data: params
  })
}

// 修改模板
export const updateTemplate = (templateId, data) => {
  return request({
    url: `/api/admin/templateManagement/${templateId}`,
    method: 'put',
    data
  })
}

// 删除模板
export const deleteTemplate = (templateId) => {
  return request({
    url: `/api/admin/templateManagement/${templateId}`,
    method: 'delete'
  })
}
