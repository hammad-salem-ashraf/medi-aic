-- Refresh is_staff to include new roles
CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin','doctor','receptionist','pharmacist','laboratory','radiologist','bloodbank','inventory')
  );
$$;

-- =========== RADIOLOGY ORDERS ===========
CREATE TABLE public.radiology_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  modality text NOT NULL,
  body_part text,
  priority text NOT NULL DEFAULT 'routine',
  status text NOT NULL DEFAULT 'ordered',
  scheduled_at timestamptz,
  findings text,
  ordered_by text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.radiology_orders TO authenticated;
GRANT ALL ON public.radiology_orders TO service_role;
ALTER TABLE public.radiology_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view radiology orders" ON public.radiology_orders
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Patients can view own radiology orders" ON public.radiology_orders
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = radiology_orders.patient_id AND p.created_by = auth.uid())
  );
CREATE POLICY "Doctors and radiologists create" ON public.radiology_orders
  FOR INSERT TO authenticated WITH CHECK (
    public.has_role(auth.uid(),'doctor') OR public.has_role(auth.uid(),'radiologist') OR public.has_role(auth.uid(),'admin')
  );
CREATE POLICY "Radiology staff update" ON public.radiology_orders
  FOR UPDATE TO authenticated USING (
    public.has_role(auth.uid(),'radiologist') OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'doctor')
  );

CREATE TRIGGER trg_radiology_orders_updated BEFORE UPDATE ON public.radiology_orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========== BLOOD UNITS ===========
CREATE TABLE public.blood_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  blood_group text NOT NULL,
  component text NOT NULL DEFAULT 'whole',
  volume_ml integer NOT NULL DEFAULT 450,
  donor_ref text,
  collected_at timestamptz,
  expires_at timestamptz,
  status text NOT NULL DEFAULT 'available',
  location text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blood_units TO authenticated;
GRANT ALL ON public.blood_units TO service_role;
ALTER TABLE public.blood_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff view blood units" ON public.blood_units
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Blood bank manage units" ON public.blood_units
  FOR ALL TO authenticated USING (
    public.has_role(auth.uid(),'bloodbank') OR public.has_role(auth.uid(),'admin')
  ) WITH CHECK (
    public.has_role(auth.uid(),'bloodbank') OR public.has_role(auth.uid(),'admin')
  );

CREATE TRIGGER trg_blood_units_updated BEFORE UPDATE ON public.blood_units
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========== BLOOD REQUESTS ===========
CREATE TABLE public.blood_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  blood_group text NOT NULL,
  component text NOT NULL DEFAULT 'whole',
  units_needed integer NOT NULL DEFAULT 1,
  priority text NOT NULL DEFAULT 'routine',
  status text NOT NULL DEFAULT 'pending',
  requested_by text,
  notes text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blood_requests TO authenticated;
GRANT ALL ON public.blood_requests TO service_role;
ALTER TABLE public.blood_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff view blood requests" ON public.blood_requests
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Patients view own blood requests" ON public.blood_requests
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM public.patients p WHERE p.id = blood_requests.patient_id AND p.created_by = auth.uid())
  );
CREATE POLICY "Doctors create blood requests" ON public.blood_requests
  FOR INSERT TO authenticated WITH CHECK (
    public.has_role(auth.uid(),'doctor') OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'bloodbank')
  );
CREATE POLICY "Blood bank update requests" ON public.blood_requests
  FOR UPDATE TO authenticated USING (
    public.has_role(auth.uid(),'bloodbank') OR public.has_role(auth.uid(),'admin')
  );

CREATE TRIGGER trg_blood_requests_updated BEFORE UPDATE ON public.blood_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========== INVENTORY ITEMS ===========
CREATE TABLE public.inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text NOT NULL UNIQUE,
  category text NOT NULL DEFAULT 'consumable',
  unit text NOT NULL DEFAULT 'ea',
  quantity integer NOT NULL DEFAULT 0,
  reorder_level integer NOT NULL DEFAULT 0,
  unit_cost numeric(10,2) NOT NULL DEFAULT 0,
  location text,
  expires_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_items TO authenticated;
GRANT ALL ON public.inventory_items TO service_role;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff view inventory" ON public.inventory_items
  FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Inventory manage" ON public.inventory_items
  FOR ALL TO authenticated USING (
    public.has_role(auth.uid(),'inventory') OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'pharmacist')
  ) WITH CHECK (
    public.has_role(auth.uid(),'inventory') OR public.has_role(auth.uid(),'admin') OR public.has_role(auth.uid(),'pharmacist')
  );

CREATE TRIGGER trg_inventory_items_updated BEFORE UPDATE ON public.inventory_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();