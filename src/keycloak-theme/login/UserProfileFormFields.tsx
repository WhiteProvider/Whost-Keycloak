import { Fragment, useEffect, useState, type Dispatch, type ReactNode } from "react";
import { assert } from "keycloakify/tools/assert";
import type { Attribute } from "keycloakify/login/KcContext";
import type { UserProfileFormFieldsProps } from "keycloakify/login/UserProfileFormFieldsProps";
import {
    getButtonToDisplayForMultivaluedAttributeField,
    useUserProfileForm,
    type FormAction,
    type FormFieldError
} from "keycloakify/login/lib/useUserProfileForm";
import { FieldError, inputBaseClasses } from "@/components";
import { EyeIcon, EyeOffIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import type { I18n } from "./i18n";
import type { KcContext } from "./KcContext";

/**
 * Champs du « User Profile » Keycloak (mise à jour du profil, e-mail,
 * inscription, revue du profil fédéré).
 *
 * Adapté du composant Keycloakify d'origine : même hook `useUserProfileForm`
 * (attributs, annotations, validateurs déclarés dans la console), mêmes noms
 * de champs. Seule la présentation change. La validation définitive reste
 * effectuée par Keycloak à la soumission.
 */
export default function UserProfileFormFields(props: UserProfileFormFieldsProps<KcContext, I18n>) {
    const {
        kcContext,
        i18n,
        onIsFormSubmittableValueChange,
        doMakeUserConfirmPassword,
        BeforeField,
        AfterField,
        kcClsx
    } = props;
    const { advancedMsg } = i18n;

    const {
        formState: { formFieldStates, isFormSubmittable },
        dispatchFormAction
    } = useUserProfileForm({ kcContext, i18n, doMakeUserConfirmPassword });

    useEffect(() => {
        onIsFormSubmittableValueChange(isFormSubmittable);
    }, [isFormSubmittable, onIsFormSubmittableValueChange]);

    return (
        <>
            {formFieldStates.map(({ attribute, displayableErrors, valueOrValues }, index) => {
                const groupHeader = (() => {
                    const groupName = attribute.group?.name ?? "";
                    const previousGroupName =
                        index === 0 ? "" : (formFieldStates[index - 1].attribute.group?.name ?? "");
                    if (groupName === previousGroupName) {
                        return null;
                    }
                    if (groupName === "" || attribute.group === undefined) {
                        return null;
                    }
                    const { group } = attribute;
                    return (
                        <div
                            className="flex flex-col gap-0.5 border-t border-border pt-4 first:border-t-0 first:pt-0"
                            {...Object.fromEntries(
                                Object.entries(group.html5DataAnnotations).map(([key, value]) => [
                                    `data-${key}`,
                                    value
                                ])
                            )}
                        >
                            <p id={`header-${group.name}`} className="text-sm font-semibold text-foreground">
                                {group.displayHeader ? advancedMsg(group.displayHeader) : group.name}
                            </p>
                            {group.displayDescription ? (
                                <p
                                    id={`description-${group.name}`}
                                    className="text-[0.8125rem] text-foreground-muted"
                                >
                                    {advancedMsg(group.displayDescription)}
                                </p>
                            ) : null}
                        </div>
                    );
                })();

                const isHidden =
                    attribute.annotations.inputType === "hidden" ||
                    (attribute.name === "password-confirm" && !doMakeUserConfirmPassword);

                const errorId = `input-error-${attribute.name}`;
                const helperBeforeId = `form-help-text-before-${attribute.name}`;
                const helperAfterId = `form-help-text-after-${attribute.name}`;
                const describedBy =
                    [
                        attribute.annotations.inputHelperTextBefore !== undefined && helperBeforeId,
                        attribute.annotations.inputHelperTextAfter !== undefined && helperAfterId,
                        displayableErrors.some(error => error.fieldIndex === undefined) && errorId
                    ]
                        .filter(Boolean)
                        .join(" ") || undefined;

                const extraProps = {
                    attribute,
                    dispatchFormAction,
                    displayableErrors,
                    valueOrValues,
                    kcClsx,
                    i18n
                };

                return (
                    <Fragment key={attribute.name}>
                        {groupHeader}
                        {BeforeField !== undefined && <BeforeField {...extraProps} />}
                        <div className={cn("flex flex-col gap-1.5", isHidden && "hidden")}>
                            {!isMultiChoice(attribute) && (
                                <label
                                    htmlFor={attribute.name}
                                    className="text-sm font-medium text-foreground"
                                >
                                    {advancedMsg(attribute.displayName ?? "")}
                                    {attribute.required && (
                                        <span aria-hidden="true" className="ms-0.5 text-danger">
                                            *
                                        </span>
                                    )}
                                </label>
                            )}
                            {attribute.annotations.inputHelperTextBefore !== undefined && (
                                <p
                                    id={helperBeforeId}
                                    className="text-[0.8125rem] text-foreground-subtle"
                                    aria-live="polite"
                                >
                                    {advancedMsg(attribute.annotations.inputHelperTextBefore)}
                                </p>
                            )}
                            <InputFieldByType
                                attribute={attribute}
                                valueOrValues={valueOrValues}
                                displayableErrors={displayableErrors}
                                dispatchFormAction={dispatchFormAction}
                                i18n={i18n}
                                describedBy={describedBy}
                            />
                            <FieldErrors
                                attribute={attribute}
                                displayableErrors={displayableErrors}
                                fieldIndex={undefined}
                            />
                            {attribute.annotations.inputHelperTextAfter !== undefined && (
                                <p
                                    id={helperAfterId}
                                    className="text-[0.8125rem] text-foreground-subtle"
                                    aria-live="polite"
                                >
                                    {advancedMsg(attribute.annotations.inputHelperTextAfter)}
                                </p>
                            )}
                            {AfterField !== undefined && <AfterField {...extraProps} />}
                        </div>
                    </Fragment>
                );
            })}
        </>
    );
}

function isMultiChoice(attribute: Attribute) {
    const { inputType } = attribute.annotations;
    return inputType === "select-radiobuttons" || inputType === "multiselect-checkboxes";
}

function FieldErrors(props: {
    attribute: Attribute;
    displayableErrors: FormFieldError[];
    fieldIndex: number | undefined;
}) {
    const { attribute, fieldIndex } = props;
    const errors = props.displayableErrors.filter(error => error.fieldIndex === fieldIndex);

    if (errors.length === 0) {
        return null;
    }

    return (
        <FieldError id={`input-error-${attribute.name}${fieldIndex === undefined ? "" : `-${fieldIndex}`}`}>
            {errors.map(({ errorMessage }, i) => (
                <Fragment key={i}>
                    {errorMessage}
                    {i !== errors.length - 1 && <br />}
                </Fragment>
            ))}
        </FieldError>
    );
}

type InputFieldByTypeProps = {
    attribute: Attribute;
    valueOrValues: string | string[];
    displayableErrors: FormFieldError[];
    dispatchFormAction: Dispatch<FormAction>;
    i18n: I18n;
    describedBy: string | undefined;
};

function InputFieldByType(props: InputFieldByTypeProps) {
    const { attribute, valueOrValues } = props;

    switch (attribute.annotations.inputType) {
        case "hidden":
            return <input type="hidden" name={attribute.name} value={valueOrValues} />;
        case "textarea":
            return <TextareaTag {...props} />;
        case "select":
        case "multiselect":
            return <SelectTag {...props} />;
        case "select-radiobuttons":
        case "multiselect-checkboxes":
            return <InputTagSelects {...props} />;
        default: {
            if (valueOrValues instanceof Array) {
                return (
                    <div className="flex flex-col gap-2">
                        {valueOrValues.map((...[, i]) => (
                            <InputTag key={i} {...props} fieldIndex={i} />
                        ))}
                    </div>
                );
            }

            if (attribute.name === "password" || attribute.name === "password-confirm") {
                return <PasswordInput {...props} />;
            }

            return <InputTag {...props} fieldIndex={undefined} />;
        }
    }
}

function PasswordInput(props: InputFieldByTypeProps) {
    const { i18n } = props;
    const [isRevealed, setIsRevealed] = useState(false);
    const label = i18n.msgStr(isRevealed ? "hidePassword" : "showPassword");

    return (
        <div className="relative">
            <InputTag
                {...props}
                fieldIndex={undefined}
                typeOverride={isRevealed ? "text" : "password"}
                className="pe-11"
            />
            <div className="absolute inset-y-0 end-0 flex items-center pe-1.5">
                <button
                    type="button"
                    onClick={() => setIsRevealed(value => !value)}
                    aria-controls={props.attribute.name}
                    aria-pressed={isRevealed}
                    aria-label={label}
                    title={label}
                    className="inline-flex size-8 items-center justify-center rounded-[calc(var(--wp-radius)-2px)] text-foreground-subtle hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    {isRevealed ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                </button>
            </div>
        </div>
    );
}

function toInt(value: number | string | undefined): number | undefined {
    return value === undefined ? undefined : parseInt(`${value}`);
}

function InputTag(
    props: InputFieldByTypeProps & {
        fieldIndex: number | undefined;
        typeOverride?: string;
        className?: string;
    }
) {
    const {
        attribute,
        fieldIndex,
        dispatchFormAction,
        valueOrValues,
        i18n,
        displayableErrors,
        describedBy,
        typeOverride
    } = props;
    const { advancedMsgStr } = i18n;
    const { annotations } = attribute;

    const type = (() => {
        if (typeOverride !== undefined) {
            return typeOverride;
        }
        const { inputType } = annotations;
        if (inputType?.startsWith("html5-")) {
            return inputType.slice(6);
        }
        return inputType ?? "text";
    })();

    const value = (() => {
        if (fieldIndex !== undefined) {
            assert(valueOrValues instanceof Array);
            return valueOrValues[fieldIndex];
        }
        assert(typeof valueOrValues === "string");
        return valueOrValues;
    })();

    const hasError = displayableErrors.find(error => error.fieldIndex === fieldIndex) !== undefined;

    const input = (
        <input
            type={type}
            id={
                fieldIndex === undefined || fieldIndex === 0
                    ? attribute.name
                    : `${attribute.name}-${fieldIndex + 1}`
            }
            name={attribute.name}
            value={value}
            className={cn(inputBaseClasses, "h-11", props.className)}
            aria-invalid={hasError || undefined}
            aria-required={attribute.required || undefined}
            aria-describedby={describedBy}
            disabled={attribute.readOnly}
            autoComplete={attribute.autocomplete}
            placeholder={
                annotations.inputTypePlaceholder === undefined
                    ? undefined
                    : advancedMsgStr(annotations.inputTypePlaceholder)
            }
            pattern={annotations.inputTypePattern}
            size={toInt(annotations.inputTypeSize)}
            maxLength={toInt(annotations.inputTypeMaxlength)}
            minLength={toInt(annotations.inputTypeMinlength)}
            max={annotations.inputTypeMax}
            min={annotations.inputTypeMin}
            step={annotations.inputTypeStep}
            {...Object.fromEntries(
                Object.entries(attribute.html5DataAnnotations ?? {}).map(([key, val]) => [`data-${key}`, val])
            )}
            onChange={event =>
                dispatchFormAction({
                    action: "update",
                    name: attribute.name,
                    valueOrValues: (() => {
                        if (fieldIndex !== undefined) {
                            assert(valueOrValues instanceof Array);
                            return valueOrValues.map((current, i) =>
                                i === fieldIndex ? event.target.value : current
                            );
                        }
                        return event.target.value;
                    })()
                })
            }
            onBlur={() => dispatchFormAction({ action: "focus lost", name: attribute.name, fieldIndex })}
        />
    );

    if (fieldIndex === undefined) {
        return input;
    }

    assert(valueOrValues instanceof Array);

    return (
        <div className="flex flex-col gap-1">
            {input}
            <FieldErrors
                attribute={attribute}
                displayableErrors={displayableErrors}
                fieldIndex={fieldIndex}
            />
            <AddRemoveButtons
                attribute={attribute}
                values={valueOrValues}
                fieldIndex={fieldIndex}
                dispatchFormAction={dispatchFormAction}
                i18n={i18n}
            />
        </div>
    );
}

function AddRemoveButtons(props: {
    attribute: Attribute;
    values: string[];
    fieldIndex: number;
    dispatchFormAction: Dispatch<FormAction>;
    i18n: I18n;
}) {
    const { attribute, values, fieldIndex, dispatchFormAction, i18n } = props;
    const { hasAdd, hasRemove } = getButtonToDisplayForMultivaluedAttributeField({
        attribute,
        values,
        fieldIndex
    });
    const idPostfix = `-${attribute.name}-${fieldIndex + 1}`;
    const linkClass =
        "rounded-sm text-[0.8125rem] font-medium text-foreground-muted underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

    if (!hasAdd && !hasRemove) {
        return null;
    }

    return (
        <div className="flex gap-3">
            {hasRemove && (
                <button
                    id={`kc-remove${idPostfix}`}
                    type="button"
                    className={linkClass}
                    onClick={() =>
                        dispatchFormAction({
                            action: "update",
                            name: attribute.name,
                            valueOrValues: values.filter((_, i) => i !== fieldIndex)
                        })
                    }
                >
                    {i18n.msg("remove")}
                </button>
            )}
            {hasAdd && (
                <button
                    id={`kc-add${idPostfix}`}
                    type="button"
                    className={linkClass}
                    onClick={() =>
                        dispatchFormAction({
                            action: "update",
                            name: attribute.name,
                            valueOrValues: [...values, ""]
                        })
                    }
                >
                    {i18n.msg("addValue")}
                </button>
            )}
        </div>
    );
}

function getOptions(attribute: Attribute): string[] {
    const { inputOptionsFromValidation } = attribute.annotations;
    if (inputOptionsFromValidation !== undefined) {
        const validator = (attribute.validators as Record<string, { options?: string[] }>)[
            inputOptionsFromValidation
        ];
        if (validator?.options !== undefined) {
            return validator.options;
        }
    }
    return attribute.validators.options?.options ?? [];
}

function optionLabel(i18n: I18n, attribute: Attribute, option: string): ReactNode {
    const { advancedMsg } = i18n;
    const { inputOptionLabels, inputOptionLabelsI18nPrefix } = attribute.annotations;
    if (inputOptionLabels !== undefined) {
        return advancedMsg(inputOptionLabels[option] ?? option);
    }
    if (inputOptionLabelsI18nPrefix !== undefined) {
        return advancedMsg(`${inputOptionLabelsI18nPrefix}.${option}`);
    }
    return option;
}

function InputTagSelects(props: InputFieldByTypeProps) {
    const { attribute, dispatchFormAction, i18n, valueOrValues, displayableErrors, describedBy } = props;
    const inputType = attribute.annotations.inputType === "select-radiobuttons" ? "radio" : "checkbox";

    return (
        <fieldset className="flex flex-col gap-2" aria-describedby={describedBy}>
            <legend className="mb-1 text-sm font-medium text-foreground">
                {i18n.advancedMsg(attribute.displayName ?? "")}
                {attribute.required && (
                    <span aria-hidden="true" className="ms-0.5 text-danger">
                        *
                    </span>
                )}
            </legend>
            {getOptions(attribute).map(option => (
                <div key={option} className="flex items-center gap-2.5">
                    <input
                        type={inputType}
                        id={`${attribute.name}-${option}`}
                        name={attribute.name}
                        value={option}
                        className="size-4 accent-[var(--wp-primary)]"
                        aria-invalid={displayableErrors.length !== 0 || undefined}
                        disabled={attribute.readOnly}
                        checked={
                            valueOrValues instanceof Array
                                ? valueOrValues.includes(option)
                                : valueOrValues === option
                        }
                        onChange={event =>
                            dispatchFormAction({
                                action: "update",
                                name: attribute.name,
                                valueOrValues: (() => {
                                    const isChecked = event.target.checked;
                                    if (valueOrValues instanceof Array) {
                                        return isChecked
                                            ? [...valueOrValues, option]
                                            : valueOrValues.filter(value => value !== option);
                                    }
                                    return isChecked ? option : "";
                                })()
                            })
                        }
                        onBlur={() =>
                            dispatchFormAction({
                                action: "focus lost",
                                name: attribute.name,
                                fieldIndex: undefined
                            })
                        }
                    />
                    <label
                        htmlFor={`${attribute.name}-${option}`}
                        className={cn("text-sm text-foreground-muted", attribute.readOnly && "opacity-60")}
                    >
                        {optionLabel(i18n, attribute, option)}
                    </label>
                </div>
            ))}
        </fieldset>
    );
}

function TextareaTag(props: InputFieldByTypeProps) {
    const { attribute, dispatchFormAction, displayableErrors, valueOrValues, describedBy } = props;
    assert(typeof valueOrValues === "string");

    return (
        <textarea
            id={attribute.name}
            name={attribute.name}
            className={cn(inputBaseClasses, "min-h-24 py-2.5")}
            aria-invalid={displayableErrors.length !== 0 || undefined}
            aria-required={attribute.required || undefined}
            aria-describedby={describedBy}
            disabled={attribute.readOnly}
            cols={toInt(attribute.annotations.inputTypeCols)}
            rows={toInt(attribute.annotations.inputTypeRows)}
            maxLength={toInt(attribute.annotations.inputTypeMaxlength)}
            value={valueOrValues}
            onChange={event =>
                dispatchFormAction({
                    action: "update",
                    name: attribute.name,
                    valueOrValues: event.target.value
                })
            }
            onBlur={() =>
                dispatchFormAction({ action: "focus lost", name: attribute.name, fieldIndex: undefined })
            }
        />
    );
}

function SelectTag(props: InputFieldByTypeProps) {
    const { attribute, dispatchFormAction, displayableErrors, i18n, valueOrValues, describedBy } = props;
    const isMultiple = attribute.annotations.inputType === "multiselect";

    return (
        <select
            id={attribute.name}
            name={attribute.name}
            className={cn(inputBaseClasses, isMultiple ? "py-2" : "h-11")}
            aria-invalid={displayableErrors.length !== 0 || undefined}
            aria-required={attribute.required || undefined}
            aria-describedby={describedBy}
            disabled={attribute.readOnly}
            multiple={isMultiple}
            size={toInt(attribute.annotations.inputTypeSize)}
            value={valueOrValues}
            onChange={event =>
                dispatchFormAction({
                    action: "update",
                    name: attribute.name,
                    valueOrValues: isMultiple
                        ? Array.from(event.target.selectedOptions).map(option => option.value)
                        : event.target.value
                })
            }
            onBlur={() =>
                dispatchFormAction({ action: "focus lost", name: attribute.name, fieldIndex: undefined })
            }
        >
            {!isMultiple && <option value=""></option>}
            {getOptions(attribute).map(option => (
                <option key={option} value={option}>
                    {optionLabel(i18n, attribute, option)}
                </option>
            ))}
        </select>
    );
}
