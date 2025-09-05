import request from '../utils/request'

// 获取ER模型列表
export const getERModelList = (params) => {
  return request({
    url: '/api/er/query',
    method: 'post',
    data: params
  })
}

// 获取ER模型详情
export const getERModel = (erId) => {
  return request({
    url: `/api/er/${erId}`,
    method: 'get'
  })
}

// 生成ER模型
export const generateERModel = (data) => {
  return request({
    url: '/api/er/generate',
    method: 'post',
    data
  })
}

// 创建/更新ER模型
export const createERModel = (data) => {
  return request({
    url: '/api/er/edit',
    method: 'put',
    data
  })
}

// 更新ER模型（复用创建接口）
export const updateERModel = (data) => {
  return request({
    url: '/api/er/edit',
    method: 'put',
    data
  })
}

// 删除ER模型
export const deleteERModel = (erId) => {
  return request({
    url: `/api/er/remove/${erId}`,
    method: 'delete'
  })
}
