"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import type { Result } from "@/lib/actions/result";

/**
 * React Hook Form checks the fields in the browser, then the server action runs.
 * If the API says no, the message goes under the right field and nothing typed is lost.
 */
export function useServerForm<Schema extends z.ZodType<FieldValues, FieldValues>, Data>(
  schema: Schema,
  defaultValues: DefaultValues<z.input<Schema>>,
  action: (values: z.output<Schema>) => Promise<Result<Data>>,
  onDone: (data: Data, message: string, form: UseFormReturn<z.input<Schema>, unknown, z.output<Schema>>) => void,
  onFail?: (status: number | undefined, form: UseFormReturn<z.input<Schema>, unknown, z.output<Schema>>) => void,
) {
  const form = useForm<z.input<Schema>, unknown, z.output<Schema>>({
    // The library's types can not follow a generic schema
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any) as any,
    defaultValues,
    mode: "onTouched",
  });
  const [busy, start] = useTransition();

  const submit = form.handleSubmit((values) => {
    form.clearErrors("root");
    start(async () => {
      const result = await action(values);
      if (result.ok) return onDone(result.data, result.message, form);
      onFail?.(result.status, form);
      const fields = Object.entries(result.fields ?? {});
      for (const [name, message] of fields) form.setError(name as Path<z.input<Schema>>, { message }, { shouldFocus: true });
      form.setError("root", { message: result.error });
      if (!fields.length) toast.error(result.error);
    });
  });

  const error = (name: Path<z.input<Schema>>) => form.getFieldState(name, form.formState).error?.message;

  return { form, submit, busy, error, problem: form.formState.errors.root?.message };
}
