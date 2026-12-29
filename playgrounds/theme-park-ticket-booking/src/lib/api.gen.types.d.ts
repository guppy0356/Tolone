
  export namespace Schemas {
    // <Schemas>
  export type Id = string
/**
 * YYYY-MM-DD
 */
export type VisitDate = string
export type LocalTime = string
export type Keyword = string
export type TicketType = ("優先入場" | "ショー指定席" | "ガイドツアー" | "食事付き")
export type TicketSort = ("priceAsc" | "priceDesc" | "nameAsc")
export type Yen = number
export type Count = number
export type Ticket = ({ id: Id, name: string, type: TicketType, adultPrice: Yen, durationMinutes: number, area: string } & Record<string, unknown>)
export type TicketSummary = (Ticket & ({ soldOut: boolean } & Record<string, unknown>))
export type TicketList = ({ today: VisitDate, lastVisitDate: VisitDate, date: VisitDate, tickets: Array<TicketSummary> } & Record<string, unknown>)
export type Slot = ({ startTime: LocalTime, endTime: LocalTime, capacity: number, remaining: Count, status: ("available" | "low" | "soldOut") } & Record<string, unknown>)
export type TicketDetail = (Ticket & ({ date: VisitDate, description: string, childPrice: Yen, notes: Array<string>, slots: Array<Slot> } & Record<string, unknown>))
/**
 * チケット、利用日、開始時刻で枠を特定する。合計1〜6人。人数の範囲違反は422。
 */
export type ReservationInput = { ticketId: Id, date: VisitDate, startTime: LocalTime, adults: number, children: number }
export type Reservation = ({ id: Id, ticketId: Id, ticketName: string, date: VisitDate, startTime: LocalTime, endTime: LocalTime, adults: number, children: number, amount: Yen, cancellable: boolean } & Record<string, unknown>)
export type ReservationList = ({ reservations: Array<Reservation>, totalAmount: Yen } & Record<string, unknown>)
export type Cancellation = ({ reservationId: Id, remaining: Count } & Record<string, unknown>)
export type ApiError = ({
  code: string;
  /**
   * 日本語の理由
   */
  message: string;
} & Record<string, unknown>)
export type RequestError = (ApiError & (Partial<{ code: "INVALID_REQUEST" }> & Record<string, unknown>))
export type MediaTypeError = (ApiError & (Partial<{ code: "JSON_REQUIRED" }> & Record<string, unknown>))
export type DateError = (ApiError & (Partial<{ code: "DATE_OUT_OF_RANGE" }> & Record<string, unknown>))
export type NotFoundError = (ApiError & (Partial<{ code: ("TICKET_NOT_FOUND" | "SLOT_NOT_FOUND" | "RESERVATION_NOT_FOUND") }> & Record<string, unknown>))
export type BookingValidationError = (ApiError & (Partial<{ code: ("DATE_OUT_OF_RANGE" | "INVALID_PARTY_SIZE" | "ADULT_REQUIRED") }> & Record<string, unknown>))
export type ConflictError = (ApiError & ((Partial<{ code: ("DUPLICATE_RESERVATION" | "TIME_OVERLAP" | "RESERVATION_LIMIT") }> & Record<string, unknown>) | ({ code?: "INSUFFICIENT_CAPACITY", remaining: Count } & Record<string, unknown>)))
export type CancellationError = (ApiError & (Partial<{ code: "CANCELLATION_CLOSED" }> & Record<string, unknown>))

    // </Schemas>
    }
  
  export namespace Endpoints {
  // <Endpoints>
  
  export type get_ListTickets = {
      method: "GET",
      path: "/api/tickets",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            query?:  Partial<{ date: Schemas.VisitDate, q: Schemas.Keyword, type: Schemas.TicketType, maxAdultPrice: Schemas.Yen, sort: Schemas.TicketSort }>,
        
        
        
        
          }
      responses: {200: Schemas.TicketList,
400: Schemas.RequestError,
422: Schemas.DateError,
},
      
    }
export type get_GetTicket = {
      method: "GET",
      path: "/api/tickets/{ticketId}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            query:  { date: Schemas.VisitDate },
        path:  { ticketId: Schemas.Id },
        
        
        
          }
      responses: {200: Schemas.TicketDetail,
400: Schemas.RequestError,
404: Schemas.NotFoundError,
422: Schemas.DateError,
},
      
    }
export type get_ListReservations = {
      method: "GET",
      path: "/api/reservations",
      requestFormat: "json",
      responseFormat: "json",
      parameters: never,
      responses: {200: Schemas.ReservationList,
},
      
    }
export type post_CreateReservation = {
      method: "POST",
      path: "/api/reservations",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        
        
        
        body:  Schemas.ReservationInput,
          }
      responses: {201: Schemas.Reservation,
400: Schemas.RequestError,
404: Schemas.NotFoundError,
409: Schemas.ConflictError,
415: Schemas.MediaTypeError,
422: Schemas.BookingValidationError,
},
      
    }
export type delete_CancelReservation = {
      method: "DELETE",
      path: "/api/reservations/{reservationId}",
      requestFormat: "json",
      responseFormat: "json",
      parameters: {
            
        path:  { reservationId: Schemas.Id },
        
        
        
          }
      responses: {200: Schemas.Cancellation,
400: Schemas.RequestError,
404: Schemas.NotFoundError,
409: Schemas.CancellationError,
},
      
    }

  // </Endpoints>
  }
  
  
     // <EndpointByMethod>
     export type EndpointByMethod = {
     get: {
           "/api/tickets": Endpoints.get_ListTickets,
"/api/tickets/{ticketId}": Endpoints.get_GetTicket,
"/api/reservations": Endpoints.get_ListReservations
         },
post: {
           "/api/reservations": Endpoints.post_CreateReservation
         },
delete: {
           "/api/reservations/{reservationId}": Endpoints.delete_CancelReservation
         }
     }
     
     // </EndpointByMethod>
     

    // <EndpointByMethod.Shorthands>
    export type GetEndpoints = EndpointByMethod["get"]
export type PostEndpoints = EndpointByMethod["post"]
export type DeleteEndpoints = EndpointByMethod["delete"]
    // </EndpointByMethod.Shorthands>
    