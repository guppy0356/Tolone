
  export namespace Schemas {
    // <Schemas>
  export type Todo = {
  id: string;
  title: string;
  /**
   * 書かれていないときは空文字
   */
  description: string;
  completed: boolean;
}
export type CreateTodoInput = { title: string, description: string }
export type UpdateTodoInput = { completed: boolean }
export type ApiError = { message: string }

    // </Schemas>
    }
  
  export namespace Endpoints {
  // <Endpoints>
  
  export type get__api_todos = {
      method: "GET",
      path: "/api/todos",
      requestFormat: "json",
      responseFormat: "json",
      parameters: never,
      responses: {200: Array<Schemas.Todo>,
},
      
    }
export type post__api_todos = {
      method: "POST",
      path: "/api/todos",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        
        
        
        body:  Schemas.CreateTodoInput,
          }
      responses: {201: Schemas.Todo,
},
      
    }
export type patch__api_todos_TodoId = {
      method: "PATCH",
      path: "/api/todos/{todoId}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        path:  { todoId: string },
        
        
        body:  Schemas.UpdateTodoInput,
          }
      responses: {200: Schemas.Todo,
404: Schemas.ApiError,
},
      
    }

  // </Endpoints>
  }
  
  
     // <EndpointByMethod>
     export type EndpointByMethod = {
     get: {
           "/api/todos": Endpoints.get__api_todos
         },
post: {
           "/api/todos": Endpoints.post__api_todos
         },
patch: {
           "/api/todos/{todoId}": Endpoints.patch__api_todos_TodoId
         }
     }
     
     // </EndpointByMethod>
     

    // <EndpointByMethod.Shorthands>
    export type GetEndpoints = EndpointByMethod["get"]
export type PostEndpoints = EndpointByMethod["post"]
export type PatchEndpoints = EndpointByMethod["patch"]
    // </EndpointByMethod.Shorthands>
    