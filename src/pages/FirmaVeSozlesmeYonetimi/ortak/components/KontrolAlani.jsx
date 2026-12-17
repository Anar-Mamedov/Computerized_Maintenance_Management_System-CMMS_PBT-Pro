import React from "react";
import PropTypes from "prop-types";
import { Checkbox } from "antd";
import { Controller, useFormContext } from "react-hook-form";

/**
 * Etiketli onay kutusu (tasarımdaki check-field). Form alanına bağlıdır; global CheckboxInput etiket
 * almadığı için metni tıklanabilir tutmak adına antd Checkbox'ın kendi etiketi kullanılır.
 */
export default function KontrolAlani({ name, etiket, disabled = false }) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Checkbox className="fs-check-field" checked={Boolean(field.value)} disabled={disabled} onChange={(olay) => field.onChange(olay.target.checked)}>
          {etiket}
        </Checkbox>
      )}
    />
  );
}

KontrolAlani.propTypes = { name: PropTypes.string.isRequired, etiket: PropTypes.string.isRequired, disabled: PropTypes.bool };
