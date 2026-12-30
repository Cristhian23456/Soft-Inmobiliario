
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "public": {
          Tables: {
            "clientes": {
                  Row: {
                    "actualizado_en": string,"cedula": string | null,"creado_en": string,"creado_por": string | null,"email": string | null,"id": string,"nombre": string,"notas": string | null,"telefono": string | null,"telefono_e164": string | null,"tenant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cedula"?: string | null,"creado_en"?: string,"creado_por"?: string | null,"email"?: string | null,"id"?: string,"nombre": string,"notas"?: string | null,"telefono"?: string | null,"telefono_e164"?: never,"tenant_id": string
                  }
                  Update: {
                    "actualizado_en"?: string,"cedula"?: string | null,"creado_en"?: string,"creado_por"?: string | null,"email"?: string | null,"id"?: string,"nombre"?: string,"notas"?: string | null,"telefono"?: string | null,"telefono_e164"?: never,"tenant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "clientes_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"etapas_embudo": {
                  Row: {
                    "es_ganada": boolean,"es_perdida": boolean,"id": string,"nombre": string,"orden": number,"tenant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "es_ganada"?: boolean,"es_perdida"?: boolean,"id"?: string,"nombre": string,"orden"?: number,"tenant_id": string
                  }
                  Update: {
                    "es_ganada"?: boolean,"es_perdida"?: boolean,"id"?: string,"nombre"?: string,"orden"?: number,"tenant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "etapas_embudo_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"invitaciones": {
                  Row: {
                    "aceptada_en": string | null,"aceptada_por": string | null,"creada_por": string | null,"creado_en": string,"email": string,"expira_en": string,"id": string,"rol": Database["public"]['Enums']["rol_tenant"],"tenant_id": string,"token": string
                  }
                  ComputedFields: never
                  Insert: {
                    "aceptada_en"?: string | null,"aceptada_por"?: string | null,"creada_por"?: string | null,"creado_en"?: string,"email": string,"expira_en"?: string,"id"?: string,"rol": Database["public"]['Enums']["rol_tenant"],"tenant_id": string,"token"?: string
                  }
                  Update: {
                    "aceptada_en"?: string | null,"aceptada_por"?: string | null,"creada_por"?: string | null,"creado_en"?: string,"email"?: string,"expira_en"?: string,"id"?: string,"rol"?: Database["public"]['Enums']["rol_tenant"],"tenant_id"?: string,"token"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "invitaciones_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"leads": {
                  Row: {
                    "actualizado_en": string,"cerrado_en": string | null,"cliente_id": string,"consentimiento_datos": boolean,"consentimiento_en": string | null,"creado_en": string,"etapa_id": string,"id": string,"lote_id": string | null,"notas": string | null,"origen": Database["public"]['Enums']["origen_lead"],"presupuesto": number | null,"proyecto_id": string | null,"tenant_id": string,"vendedor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"cerrado_en"?: string | null,"cliente_id": string,"consentimiento_datos"?: boolean,"consentimiento_en"?: string | null,"creado_en"?: string,"etapa_id": string,"id"?: string,"lote_id"?: string | null,"notas"?: string | null,"origen"?: Database["public"]['Enums']["origen_lead"],"presupuesto"?: number | null,"proyecto_id"?: string | null,"tenant_id": string,"vendedor_id"?: string | null
                  }
                  Update: {
                    "actualizado_en"?: string,"cerrado_en"?: string | null,"cliente_id"?: string,"consentimiento_datos"?: boolean,"consentimiento_en"?: string | null,"creado_en"?: string,"etapa_id"?: string,"id"?: string,"lote_id"?: string | null,"notas"?: string | null,"origen"?: Database["public"]['Enums']["origen_lead"],"presupuesto"?: number | null,"proyecto_id"?: string | null,"tenant_id"?: string,"vendedor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "leads_cliente_id_tenant_id_fkey"
      columns: ["cliente_id","tenant_id"]
isOneToOne: false
      referencedRelation: "clientes"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "leads_etapa_id_tenant_id_fkey"
      columns: ["etapa_id","tenant_id"]
isOneToOne: false
      referencedRelation: "etapas_embudo"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "leads_lote_id_tenant_id_fkey"
      columns: ["lote_id","tenant_id"]
isOneToOne: false
      referencedRelation: "lotes"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "leads_proyecto_id_tenant_id_fkey"
      columns: ["proyecto_id","tenant_id"]
isOneToOne: false
      referencedRelation: "proyectos"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"lotes": {
                  Row: {
                    "actualizado_en": string,"apartado_hasta": string | null,"apartado_por": string | null,"area_m2": number,"campos_extra": NonNullable<Json>,"codigo": string,"creado_en": string,"estado": Database["public"]['Enums']["lote_estado"],"estado_cambiado_en": string,"id": string,"manzana_id": string | null,"poligono": unknown,"precio_m2": number,"precio_total": number | null,"proyecto_id": string,"tenant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "actualizado_en"?: string,"apartado_hasta"?: string | null,"apartado_por"?: string | null,"area_m2": number,"campos_extra"?: NonNullable<Json>,"codigo": string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["lote_estado"],"estado_cambiado_en"?: string,"id"?: string,"manzana_id"?: string | null,"poligono"?: unknown,"precio_m2": number,"precio_total"?: never,"proyecto_id": string,"tenant_id": string
                  }
                  Update: {
                    "actualizado_en"?: string,"apartado_hasta"?: string | null,"apartado_por"?: string | null,"area_m2"?: number,"campos_extra"?: NonNullable<Json>,"codigo"?: string,"creado_en"?: string,"estado"?: Database["public"]['Enums']["lote_estado"],"estado_cambiado_en"?: string,"id"?: string,"manzana_id"?: string | null,"poligono"?: unknown,"precio_m2"?: number,"precio_total"?: never,"proyecto_id"?: string,"tenant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "lotes_manzana_id_tenant_id_fkey"
      columns: ["manzana_id","tenant_id"]
isOneToOne: false
      referencedRelation: "manzanas"
      referencedColumns: ["id","tenant_id"]
    },{
      foreignKeyName: "lotes_proyecto_id_tenant_id_fkey"
      columns: ["proyecto_id","tenant_id"]
isOneToOne: false
      referencedRelation: "proyectos"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"manzanas": {
                  Row: {
                    "codigo": string,"creado_en": string,"id": string,"proyecto_id": string,"tenant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "codigo": string,"creado_en"?: string,"id"?: string,"proyecto_id": string,"tenant_id": string
                  }
                  Update: {
                    "codigo"?: string,"creado_en"?: string,"id"?: string,"proyecto_id"?: string,"tenant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "manzanas_proyecto_id_tenant_id_fkey"
      columns: ["proyecto_id","tenant_id"]
isOneToOne: false
      referencedRelation: "proyectos"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"miembros": {
                  Row: {
                    "creado_en": string,"rol": Database["public"]['Enums']["rol_tenant"],"tenant_id": string,"usuario_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"rol": Database["public"]['Enums']["rol_tenant"],"tenant_id": string,"usuario_id": string
                  }
                  Update: {
                    "creado_en"?: string,"rol"?: Database["public"]['Enums']["rol_tenant"],"tenant_id"?: string,"usuario_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "miembros_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"notas_lead": {
                  Row: {
                    "autor_id": string | null,"creado_en": string,"id": string,"lead_id": string,"tenant_id": string,"texto": string
                  }
                  ComputedFields: never
                  Insert: {
                    "autor_id"?: string | null,"creado_en"?: string,"id"?: string,"lead_id": string,"tenant_id": string,"texto": string
                  }
                  Update: {
                    "autor_id"?: string | null,"creado_en"?: string,"id"?: string,"lead_id"?: string,"tenant_id"?: string,"texto"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "notas_lead_lead_id_tenant_id_fkey"
      columns: ["lead_id","tenant_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id","tenant_id"]
    }
                  ]
                },"proyectos": {
                  Row: {
                    "area_total_m2": number | null,"campos_extra": NonNullable<Json>,"creado_en": string,"descripcion": string | null,"id": string,"nombre": string,"tenant_id": string,"ubicacion": unknown
                  }
                  ComputedFields: never
                  Insert: {
                    "area_total_m2"?: number | null,"campos_extra"?: NonNullable<Json>,"creado_en"?: string,"descripcion"?: string | null,"id"?: string,"nombre": string,"tenant_id": string,"ubicacion"?: unknown
                  }
                  Update: {
                    "area_total_m2"?: number | null,"campos_extra"?: NonNullable<Json>,"creado_en"?: string,"descripcion"?: string | null,"id"?: string,"nombre"?: string,"tenant_id"?: string,"ubicacion"?: unknown
                  }
                  Relationships: [
                    {
      foreignKeyName: "proyectos_tenant_id_fkey"
      columns: ["tenant_id"]
isOneToOne: false
      referencedRelation: "tenants"
      referencedColumns: ["id"]
    }
                  ]
                },"tenants": {
                  Row: {
                    "creado_en": string,"id": string,"nombre": string,"ruc": string | null,"tipo": Database["public"]['Enums']["tenant_tipo"]
                  }
                  ComputedFields: never
                  Insert: {
                    "creado_en"?: string,"id"?: string,"nombre": string,"ruc"?: string | null,"tipo"?: Database["public"]['Enums']["tenant_tipo"]
                  }
                  Update: {
                    "creado_en"?: string,"id"?: string,"nombre"?: string,"ruc"?: string | null,"tipo"?: Database["public"]['Enums']["tenant_tipo"]
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "aceptar_invitacion":
{ Args: { "p_token": string }; Returns: string
                           },
"apartar_lote":
{ Args: { "p_horas"?: number,"p_lote": string }; Returns: {
              "actualizado_en": string,
"apartado_hasta": string | null,
"apartado_por": string | null,
"area_m2": number,
"campos_extra": NonNullable<Json>,
"codigo": string,
"creado_en": string,
"estado": Database["public"]['Enums']["lote_estado"],
"estado_cambiado_en": string,
"id": string,
"manzana_id": string | null,
"poligono": unknown,
"precio_m2": number,
"precio_total": number | null,
"proyecto_id": string,
"tenant_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "lotes"
        isOneToOne: true
        isSetofReturn: false
      } },
"cambiar_estado_lote":
{ Args: { "p_estado": Database["public"]['Enums']["lote_estado"],"p_lote": string }; Returns: {
              "actualizado_en": string,
"apartado_hasta": string | null,
"apartado_por": string | null,
"area_m2": number,
"campos_extra": NonNullable<Json>,
"codigo": string,
"creado_en": string,
"estado": Database["public"]['Enums']["lote_estado"],
"estado_cambiado_en": string,
"id": string,
"manzana_id": string | null,
"poligono": unknown,
"precio_m2": number,
"precio_total": number | null,
"proyecto_id": string,
"tenant_id": string
            }
                          SetofOptions: {
        from: "*"
        to: "lotes"
        isOneToOne: true
        isSetofReturn: false
      } },
"crear_etapas_por_defecto":
{ Args: { "p_tenant": string }; Returns: undefined
                           },
"crear_lead":
{ Args: { "p_consentimiento"?: boolean,"p_email"?: string,"p_nombre": string,"p_notas"?: string,"p_origen"?: Database["public"]['Enums']["origen_lead"],"p_presupuesto"?: number,"p_proyecto"?: string,"p_telefono"?: string,"p_tenant": string,"p_vendedor"?: string }; Returns: string
                           },
"crear_tenant":
{ Args: { "p_nombre": string,"p_ruc"?: string,"p_tipo"?: Database["public"]['Enums']["tenant_tipo"] }; Returns: string
                           },
"es_miembro":
{ Args: { "p_tenant": string }; Returns: boolean
                           },
"importar_lotes":
{ Args: { "p_filas": Json,"p_proyecto": string }; Returns: number
                           },
"liberar_apartados_vencidos":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"listar_miembros":
{ Args: { "p_tenant": string }; Returns: {
              "desde": string,"email": string,"nombre": string,"rol": Database["public"]['Enums']["rol_tenant"],"usuario_id": string
            }[]
                           },
"normalizar_telefono_ec":
{ Args: { "p": string }; Returns: string
                           },
"tiene_rol":
{ Args: { "p_roles": (Database["public"]['Enums']["rol_tenant"])[],"p_tenant": string }; Returns: boolean
                           },
"transicion_lote_valida":
{ Args: { "p_desde": Database["public"]['Enums']["lote_estado"],"p_es_admin": boolean,"p_hacia": Database["public"]['Enums']["lote_estado"] }; Returns: boolean
                           },
"ve_todos_los_leads":
{ Args: { "p_tenant": string }; Returns: boolean
                           },
"ver_invitacion":
{ Args: { "p_token": string }; Returns: {
              "email": string,"empresa": string,"estado": string,"rol": Database["public"]['Enums']["rol_tenant"]
            }[]
                           }
          }
          Enums: {
            "lote_estado": "disponible"|"apartado"|"reservado"|"negociacion"|"vendido"|"escriturado","origen_lead": "whatsapp"|"facebook"|"instagram"|"web"|"referido"|"visita"|"otro","rol_tenant": "dueno"|"gerente"|"vendedor"|"cobranza"|"arquitecto"|"maestro"|"encargado","tenant_tipo": "inmobiliaria"|"estudio"|"tienda"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "public": {
          Enums: {
            "lote_estado": ["disponible", "apartado", "reservado", "negociacion", "vendido", "escriturado"],"origen_lead": ["whatsapp", "facebook", "instagram", "web", "referido", "visita", "otro"],"rol_tenant": ["dueno", "gerente", "vendedor", "cobranza", "arquitecto", "maestro", "encargado"],"tenant_tipo": ["inmobiliaria", "estudio", "tienda"]
          }
        }
} as const
