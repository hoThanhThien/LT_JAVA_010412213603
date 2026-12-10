import { useMutation, useQueryClient } from "@tanstack/react-query";
import consultationApiRequests from "@/apiRequests/consultation";

export const useCreateConsultationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: consultationApiRequests.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-consultations"] });
      queryClient.invalidateQueries({ queryKey: ["storeowner-consultations"] });
    },
  });
};
