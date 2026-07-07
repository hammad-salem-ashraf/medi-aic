
ALTER TABLE public.radiology_orders
  ADD COLUMN IF NOT EXISTS report_path text,
  ADD COLUMN IF NOT EXISTS report_filename text,
  ADD COLUMN IF NOT EXISTS report_content_type text,
  ADD COLUMN IF NOT EXISTS report_uploaded_at timestamptz,
  ADD COLUMN IF NOT EXISTS report_uploaded_by uuid;

-- Storage policies for radiology-reports bucket
CREATE POLICY "Radiology staff can upload reports"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'radiology-reports'
  AND (public.has_role(auth.uid(), 'radiologist') OR public.has_role(auth.uid(), 'admin'))
);

CREATE POLICY "Radiology staff can update reports"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'radiology-reports'
  AND (public.has_role(auth.uid(), 'radiologist') OR public.has_role(auth.uid(), 'admin'))
);

CREATE POLICY "Radiology staff can delete reports"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'radiology-reports'
  AND (public.has_role(auth.uid(), 'radiologist') OR public.has_role(auth.uid(), 'admin'))
);

CREATE POLICY "Staff can read radiology reports"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'radiology-reports' AND public.is_staff(auth.uid())
);

CREATE POLICY "Patients can read own radiology reports"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'radiology-reports'
  AND EXISTS (
    SELECT 1 FROM public.radiology_orders r
    JOIN public.patients p ON p.id = r.patient_id
    WHERE r.report_path = storage.objects.name
      AND p.created_by = auth.uid()
  )
);
